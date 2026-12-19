import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.tables import MoodboardItem, User
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/moodboard", tags=["Style Moodboard"])

STARTER_MOODBOARD = [
    {
        "title": "Tailored Beige Blazer & Leather Tote",
        "image_url": "/editorial/look-elegant.jpg",
        "category": "Outfit",
        "collection_name": "Minimal",
        "palette": ["#D9CBB9", "#252525", "#6E4A30", "#F8F6F1"],
        "note": "Layer a structured oatmeal blazer over dark knitwear and wide-leg charcoal trousers.",
        "aspect_ratio": "tall",
    },
    {
        "title": "Ivory & Sage Power Tailoring",
        "image_url": "/editorial/look-minimal.jpg",
        "category": "Outfit",
        "collection_name": "Formal",
        "palette": ["#F4F4F0", "#89C9A3", "#C7B8E8", "#77736D"],
        "note": "Monochrome suiting softened with tonal neutral tees and relaxed proportions.",
        "aspect_ratio": "portrait",
    },
    {
        "title": "Olive Trench & Sheer Monochrome",
        "image_url": "/editorial/hero-editorial.jpg",
        "category": "Editorial",
        "collection_name": "Evening",
        "palette": ["#687244", "#252525", "#D9CBB9", "#EEE9DF"],
        "note": "Belted trench silhouette balanced with sleek dark accessories for rainy city evenings.",
        "aspect_ratio": "tall",
    },
    {
        "title": "Soft Lavender & Charcoal Neutral Palette",
        "image_url": None,
        "category": "Colour Palette",
        "collection_name": "Colour Palettes",
        "palette": ["#F8F6F1", "#C7B8E8", "#D9CBB9", "#252525"],
        "note": "Core capsule colour story: warm ivory base + soft lavender accent + deep charcoal anchor.",
        "aspect_ratio": "square",
    },
    {
        "title": "Relaxed Linen Monochrome Studio",
        "image_url": "/editorial/look-wardrobe.jpg",
        "category": "Outfit",
        "collection_name": "College",
        "palette": ["#EEE9DF", "#F8F6F1", "#252525", "#77736D"],
        "note": "Effortless cream cotton knit & wide trousers for sunny campus mornings.",
        "aspect_ratio": "portrait",
    },
    {
        "title": "Sculpted Ivory Drape Silhouette",
        "image_url": "/editorial/atelier-drape.jpg",
        "category": "Editorial",
        "collection_name": "Minimal",
        "palette": ["#F4F4F0", "#D9CBB9", "#77736D", "#252525"],
        "note": "Focus on clean fabric drape and asymmetric waistlines when styling neutral pieces.",
        "aspect_ratio": "tall",
    },
    {
        "title": "Espresso, Camel & Midnight Navy",
        "image_url": None,
        "category": "Colour Palette",
        "collection_name": "Colour Palettes",
        "palette": ["#6E4A30", "#C19A6B", "#1C2A4A", "#ECE5D6"],
        "note": "Rich heritage combination for leather loafers, trench coats, and tailored trousers.",
        "aspect_ratio": "square",
    },
]


class MoodboardCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    image_url: Optional[str] = Field(default=None, max_length=500)
    category: str = Field(default="Outfit", max_length=60)
    collection_name: str = Field(default="Minimal", max_length=80)
    palette: List[str] = Field(default_factory=list)
    note: Optional[str] = Field(default="", max_length=500)
    aspect_ratio: str = Field(default="portrait", max_length=20)


class MoodboardUpdateRequest(BaseModel):
    note: Optional[str] = Field(default=None, max_length=500)
    collection_name: Optional[str] = Field(default=None, max_length=80)
    is_saved: Optional[bool] = None


def _serialize_mood(item: MoodboardItem) -> dict:
    try:
        palette = json.loads(item.palette_json) if item.palette_json else []
    except Exception:
        palette = []
    return {
        "id": item.id,
        "title": item.title,
        "image_url": item.image_url,
        "category": item.category,
        "collection_name": item.collection_name,
        "palette": palette,
        "note": item.note or "",
        "aspect_ratio": item.aspect_ratio,
        "is_saved": bool(item.is_saved),
        "created_at": item.created_at.isoformat() if item.created_at else None,
    }


@router.get("")
def list_moodboard(
    collection: Optional[str] = Query(default=None),
    saved_only: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(MoodboardItem)
        .filter(MoodboardItem.user_id == current_user.id)
        .order_by(MoodboardItem.created_at.desc())
        .all()
    )
    if not rows:
        for entry in STARTER_MOODBOARD:
            db.add(
                MoodboardItem(
                    user_id=current_user.id,
                    title=entry["title"],
                    image_url=entry["image_url"],
                    category=entry["category"],
                    collection_name=entry["collection_name"],
                    palette_json=json.dumps(entry["palette"]),
                    note=entry["note"],
                    aspect_ratio=entry["aspect_ratio"],
                    is_saved=True,
                )
            )
        db.commit()
        rows = (
            db.query(MoodboardItem)
            .filter(MoodboardItem.user_id == current_user.id)
            .order_by(MoodboardItem.created_at.desc())
            .all()
        )

    all_collections = sorted({r.collection_name for r in rows})
    filtered = rows
    if collection and collection != "All":
        filtered = [r for r in filtered if r.collection_name.lower() == collection.lower()]
    if saved_only:
        filtered = [r for r in filtered if r.is_saved]

    return {
        "items": [_serialize_mood(r) for r in filtered],
        "collections": all_collections,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_moodboard_item(
    payload: MoodboardCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = MoodboardItem(
        user_id=current_user.id,
        title=payload.title.strip(),
        image_url=payload.image_url,
        category=payload.category.strip(),
        collection_name=payload.collection_name.strip() or "Minimal",
        palette_json=json.dumps(payload.palette),
        note=(payload.note or "").strip(),
        aspect_ratio=payload.aspect_ratio,
        is_saved=True,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"item": _serialize_mood(item), "message": "Saved inspiration to moodboard."}


@router.put("/{item_id}")
def update_moodboard_item(
    item_id: int,
    payload: MoodboardUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(MoodboardItem)
        .filter(MoodboardItem.id == item_id, MoodboardItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Moodboard item not found.")
    if payload.note is not None:
        item.note = payload.note.strip()
    if payload.collection_name is not None:
        item.collection_name = payload.collection_name.strip() or item.collection_name
    if payload.is_saved is not None:
        item.is_saved = payload.is_saved
    db.commit()
    db.refresh(item)
    return {"item": _serialize_mood(item), "message": "Moodboard updated."}


@router.delete("/{item_id}")
def delete_moodboard_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(MoodboardItem)
        .filter(MoodboardItem.id == item_id, MoodboardItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Moodboard item not found.")
    db.delete(item)
    db.commit()
    return {"message": "Removed from moodboard."}
