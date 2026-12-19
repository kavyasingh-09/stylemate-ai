import json
import uuid
from pathlib import Path
from typing import List, Optional

import numpy as np
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session

from app.ai.vision import FASHION_COLOURS, vision_pipeline
from app.database import get_db
from app.models.tables import Clothing, User
from app.services.seed_service import seed_starter_wardrobe
from app.utils.security import get_current_user
from config import settings

router = APIRouter(prefix="/api/wardrobe", tags=["Wardrobe"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
VALID_CATEGORIES = ["Tops", "Bottoms", "Dresses", "Shoes", "Accessories", "Outerwear"]


def serialize_clothing(item: Clothing) -> dict:
    try:
        labels = json.loads(item.ai_labels) if item.ai_labels else []
    except Exception:
        labels = []
    return {
        "id": item.id,
        "user_id": item.user_id,
        "image_path": item.image_path,
        "image_url": f"/{item.image_path.lstrip('/')}",
        "clothing_name": item.clothing_name,
        "category": item.category,
        "clothing_type": item.clothing_type,
        "colour": item.colour,
        "colour_hex": item.colour_hex,
        "secondary_colour": item.secondary_colour,
        "season": item.season,
        "occasion": item.occasion,
        "ai_labels": labels,
        "wear_count": item.wear_count,
        "is_favourite": bool(getattr(item, "is_favourite", False)),
        "created_at": item.created_at.isoformat() if item.created_at else None,
    }


def _save_upload_file(upload: UploadFile, user_id: int) -> tuple[Path, str]:
    ext = Path(upload.filename or "garment.jpg").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format. Please upload JPG, PNG, or WebP.",
        )
    content = upload.file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"Image exceeds {settings.MAX_UPLOAD_SIZE_MB}MB size limit.",
        )
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")

    user_dir = settings.UPLOAD_DIR / f"user_{user_id}"
    user_dir.mkdir(parents=True, exist_ok=True)
    filename = f"item_{uuid.uuid4().hex[:12]}{ext}"
    full_path = user_dir / filename
    full_path.write_bytes(content)
    rel_path = f"uploads/user_{user_id}/{filename}"
    return full_path, rel_path


def _colour_to_hex(colour_name: str) -> str:
    rgb = FASHION_COLOURS.get(colour_name)
    if not rgb:
        return "#242424"
    return "#{:02X}{:02X}{:02X}".format(*rgb)


@router.post("/analyze")
def analyze_clothing_image(
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Run pretrained MobileNetV2 + OpenCV + KMeans analysis and studio cutout before saving."""
    full_path, rel_path = _save_upload_file(image, current_user.id)
    try:
        analysis = vision_pipeline.analyze_image(full_path, generate_cutout=True)
    except Exception as exc:
        if full_path.exists():
            full_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=f"Image analysis failed: {exc}")

    studio_rel = None
    if analysis.get("studio_filename"):
        studio_rel = f"uploads/user_{current_user.id}/{analysis['studio_filename']}"

    return {
        "temp_image_path": studio_rel or rel_path,
        "preview_url": f"/{studio_rel or rel_path}",
        "original_image_path": rel_path,
        "original_preview_url": f"/{rel_path}",
        "studio_image_path": studio_rel,
        "studio_preview_url": f"/{studio_rel}" if studio_rel else None,
        **analysis,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_clothing_item(
    clothing_name: str = Form(...),
    category: str = Form(...),
    colour: str = Form(...),
    season: str = Form("All-Season"),
    occasion: str = Form("Casual"),
    clothing_type: str = Form("Casual Piece"),
    colour_hex: Optional[str] = Form(None),
    secondary_colour: Optional[str] = Form(None),
    ai_labels: Optional[str] = Form(None),
    embedding: Optional[str] = Form(None),
    temp_image_path: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail=f"Category must be one of: {', '.join(VALID_CATEGORIES)}",
        )

    rel_path: Optional[str] = None
    analyzed_data: Optional[dict] = None

    if image is not None:
        full_path, rel_path = _save_upload_file(image, current_user.id)
        try:
            analyzed_data = vision_pipeline.analyze_image(full_path)
        except Exception as exc:
            if full_path.exists():
                full_path.unlink(missing_ok=True)
            raise HTTPException(status_code=400, detail=f"Failed to process image: {exc}")
    elif temp_image_path:
        expected_prefix = f"uploads/user_{current_user.id}/"
        clean_rel = temp_image_path.lstrip("/")
        if not clean_rel.startswith(expected_prefix):
            raise HTTPException(status_code=400, detail="Invalid staged image path.")
        candidate = settings.BASE_DIR / clean_rel
        if not candidate.exists():
            raise HTTPException(status_code=400, detail="Analyzed image file no longer exists.")
        rel_path = clean_rel
    else:
        raise HTTPException(status_code=400, detail="Please upload a garment image.")

    resolved_hex = colour_hex or (analyzed_data["colour_hex"] if analyzed_data else _colour_to_hex(colour))
    resolved_secondary = secondary_colour if secondary_colour is not None else (analyzed_data["secondary_colour"] if analyzed_data else None)
    resolved_labels = ai_labels or (json.dumps(analyzed_data["ai_labels"]) if analyzed_data else "[]")
    resolved_embedding = embedding or (analyzed_data["embedding"] if analyzed_data else None)

    item = Clothing(
        user_id=current_user.id,
        image_path=rel_path,
        clothing_name=clothing_name.strip(),
        category=category,
        clothing_type=clothing_type.strip() or "Casual Piece",
        colour=colour.strip(),
        colour_hex=resolved_hex,
        secondary_colour=resolved_secondary.strip() if resolved_secondary else None,
        season=season.strip() or "All-Season",
        occasion=occasion.strip() or "Casual",
        ai_labels=resolved_labels,
        embedding=resolved_embedding,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"item": serialize_clothing(item), "message": "Added piece to your digital wardrobe."}


@router.get("")
def list_wardrobe(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    colour: Optional[str] = Query(default=None),
    season: Optional[str] = Query(default=None),
    sort: Optional[str] = Query(default="newest"),
    favourites_only: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    all_items: List[Clothing] = (
        db.query(Clothing)
        .filter(Clothing.user_id == current_user.id)
        .order_by(Clothing.created_at.desc())
        .all()
    )

    category_counts = {cat: 0 for cat in VALID_CATEGORIES}
    colour_counts: dict[str, int] = {}
    for item in all_items:
        category_counts[item.category] = category_counts.get(item.category, 0) + 1
        colour_counts[item.colour] = colour_counts.get(item.colour, 0) + 1

    filtered = all_items
    if category and category != "All":
        filtered = [i for i in filtered if i.category.lower() == category.lower()]
    if colour and colour != "All":
        filtered = [i for i in filtered if i.colour.lower() == colour.lower()]
    if season and season != "All":
        filtered = [i for i in filtered if i.season.lower() == season.lower()]
    if favourites_only:
        filtered = [i for i in filtered if bool(getattr(i, "is_favourite", False))]
    if search:
        q = search.strip().lower()
        filtered = [
            i
            for i in filtered
            if q in i.clothing_name.lower()
            or q in i.clothing_type.lower()
            or q in i.colour.lower()
            or q in i.occasion.lower()
            or q in i.category.lower()
        ]

    if sort == "most_worn":
        filtered = sorted(filtered, key=lambda i: (i.wear_count or 0), reverse=True)
    elif sort == "name":
        filtered = sorted(filtered, key=lambda i: i.clothing_name.lower())
    elif sort == "oldest":
        filtered = sorted(filtered, key=lambda i: i.created_at or 0)

    return {
        "items": [serialize_clothing(i) for i in filtered],
        "total_count": len(all_items),
        "filtered_count": len(filtered),
        "category_counts": category_counts,
        "colour_counts": colour_counts,
    }


@router.post("/seed-starter")
def load_starter_wardrobe(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing_count = db.query(Clothing).filter(Clothing.user_id == current_user.id).count()
    if existing_count >= 15:
        raise HTTPException(
            status_code=400,
            detail="Your wardrobe already has 15+ pieces. Starter kit is intended for getting started quickly.",
        )
    items = seed_starter_wardrobe(db, current_user.id)
    return {
        "items": [serialize_clothing(i) for i in items],
        "count": len(items),
        "message": f"Added {len(items)} AI-analyzed starter pieces to your wardrobe.",
    }


@router.get("/{item_id}")
def get_clothing_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Clothing)
        .filter(Clothing.id == item_id, Clothing.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Clothing item not found.")

    # Find visually similar pieces using stored embeddings
    similar_items = []
    if item.embedding:
        try:
            target_vec = np.array(json.loads(item.embedding), dtype=np.float32)
            others = (
                db.query(Clothing)
                .filter(Clothing.user_id == current_user.id, Clothing.id != item.id)
                .all()
            )
            scored = []
            for other in others:
                if not other.embedding:
                    continue
                vec = np.array(json.loads(other.embedding), dtype=np.float32)
                if vec.shape == target_vec.shape:
                    sim = float(cosine_similarity([target_vec], [vec])[0][0])
                    scored.append((sim, other))
            scored.sort(key=lambda x: x[0], reverse=True)
            similar_items = [
                {**serialize_clothing(o), "similarity": round(s * 100, 1)}
                for s, o in scored[:3]
            ]
        except Exception:
            similar_items = []

    return {"item": serialize_clothing(item), "similar_items": similar_items}


@router.put("/{item_id}")
def update_clothing_item(
    item_id: int,
    clothing_name: str = Form(...),
    category: str = Form(...),
    colour: str = Form(...),
    season: str = Form("All-Season"),
    occasion: str = Form("Casual"),
    clothing_type: str = Form("Casual Piece"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Clothing)
        .filter(Clothing.id == item_id, Clothing.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Clothing item not found.")
    if category not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid clothing category.")

    item.clothing_name = clothing_name.strip()
    item.category = category
    item.clothing_type = clothing_type.strip() or item.clothing_type
    if item.colour != colour.strip():
        item.colour = colour.strip()
        item.colour_hex = _colour_to_hex(item.colour)
    item.season = season.strip()
    item.occasion = occasion.strip()

    db.commit()
    db.refresh(item)
    return {"item": serialize_clothing(item), "message": "Wardrobe piece updated."}


@router.patch("/{item_id}/favourite")
def toggle_clothing_favourite(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Clothing)
        .filter(Clothing.id == item_id, Clothing.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Clothing item not found.")

    item.is_favourite = not bool(getattr(item, "is_favourite", False))
    db.commit()
    db.refresh(item)
    return {
        "item": serialize_clothing(item),
        "is_favourite": item.is_favourite,
        "message": "Added to favourite pieces." if item.is_favourite else "Removed from favourite pieces.",
    }


@router.delete("/{item_id}")
def delete_clothing_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(Clothing)
        .filter(Clothing.id == item_id, Clothing.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Clothing item not found.")

    img_full = settings.BASE_DIR / item.image_path.lstrip("/")
    db.delete(item)
    db.commit()
    if img_full.exists():
        img_full.unlink(missing_ok=True)
    return {"message": "Clothing piece removed from wardrobe."}
