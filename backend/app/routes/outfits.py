import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.ai.recommender import (
    find_best_swap_candidates,
    generate_capsule_wardrobe,
    generate_outfit_recommendations,
    score_outfit_items,
)
from app.database import get_db
from app.models.tables import Clothing, Favourite, Outfit, OutfitItem, User
from app.routes.wardrobe import serialize_clothing
from app.services.weather_service import fetch_weather_for_city
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/outfits", tags=["Outfits & AI Stylist"])


class GenerateOutfitsRequest(BaseModel):
    occasion: str = Field(default="Casual", max_length=60)
    weather: str = Field(default="Sunny", max_length=60)
    style: str = Field(default="Minimal", max_length=60)
    preferred_colour: Optional[str] = Field(default=None, max_length=60)
    city: Optional[str] = Field(default=None, max_length=100)
    use_live_weather: bool = Field(default=False)
    limit: int = Field(default=6, ge=1, le=12)
    description: Optional[str] = Field(default=None, max_length=250)
    exclude_outfit_ids: List[int] = Field(default_factory=list)


class CustomOutfitRequest(BaseModel):
    item_ids: List[int] = Field(..., min_length=1, max_length=8)
    outfit_name: Optional[str] = Field(default=None, max_length=180)
    occasion: str = Field(default="Casual", max_length=60)
    weather: str = Field(default="Sunny", max_length=60)
    style: str = Field(default="Minimal", max_length=60)
    save_to_favourites: bool = Field(default=False)


class CapsuleRequest(BaseModel):
    days: int = Field(default=3, ge=2, le=7)
    occasions: List[str] = Field(default_factory=lambda: ["Travel", "Casual"])
    weather: str = Field(default="Sunny", max_length=60)
    style: str = Field(default="Minimal", max_length=60)
    city: Optional[str] = Field(default=None, max_length=100)
    use_live_weather: bool = Field(default=False)


class SwapItemRequest(BaseModel):
    replace_clothing_id: int
    preferred_clothing_id: Optional[int] = None


def _serialize_outfit(outfit: Outfit, favourite_ids: set[int]) -> dict:
    items = [serialize_clothing(link.clothing) for link in outfit.items if link.clothing]
    try:
        palette = json.loads(outfit.colour_palette) if outfit.colour_palette else []
    except Exception:
        palette = []
    return {
        "id": outfit.id,
        "outfit_name": outfit.outfit_name,
        "occasion": outfit.occasion,
        "weather": outfit.weather,
        "style": outfit.style,
        "score": outfit.score,
        "explanation": outfit.explanation,
        "colour_palette": palette,
        "is_favourite": outfit.id in favourite_ids,
        "created_at": outfit.created_at.isoformat() if outfit.created_at else None,
        "items": items,
    }


def _user_favourite_outfit_ids(db: Session, user_id: int) -> set[int]:
    rows = db.query(Favourite.outfit_id).filter(Favourite.user_id == user_id).all()
    return {r[0] for r in rows}


@router.post("/generate")
def generate_outfits(
    payload: GenerateOutfitsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    wardrobe: List[Clothing] = (
        db.query(Clothing).filter(Clothing.user_id == current_user.id).all()
    )

    weather_context = None
    active_weather = payload.weather
    temp_c = None

    if payload.use_live_weather:
        weather_context = fetch_weather_for_city(payload.city or current_user.default_city)
        active_weather = weather_context["weather_category"]
        temp_c = weather_context["temperature_c"]

    exclude_sigs: set = set()
    if payload.exclude_outfit_ids:
        prev_outfits = (
            db.query(Outfit)
            .options(joinedload(Outfit.items))
            .filter(Outfit.user_id == current_user.id, Outfit.id.in_(payload.exclude_outfit_ids))
            .all()
        )
        for po in prev_outfits:
            exclude_sigs.add(tuple(sorted(l.clothing_id for l in po.items)))

    result = generate_outfit_recommendations(
        wardrobe=wardrobe,
        occasion=payload.occasion,
        weather=active_weather,
        style=payload.style,
        preferred_colour=payload.preferred_colour,
        temp_c=temp_c,
        limit=payload.limit,
        description=payload.description,
        exclude_signatures=exclude_sigs if exclude_sigs else None,
    )

    if not result["recommendations"]:
        return {
            "outfits": [],
            "message": result["message"],
            "weather_context": weather_context,
            "total_candidates_evaluated": 0,
        }

    saved_outfits = []
    for rec in result["recommendations"]:
        outfit = Outfit(
            user_id=current_user.id,
            outfit_name=rec["outfit_name"],
            occasion=rec["occasion"],
            weather=rec["weather"],
            style=rec["style"],
            score=rec["score"],
            explanation=rec["explanation"],
            colour_palette=json.dumps(rec["colour_palette"]),
        )
        db.add(outfit)
        db.flush()

        for cloth in rec["items"]:
            db.add(OutfitItem(outfit_id=outfit.id, clothing_id=cloth.id))

        saved_outfits.append((outfit, rec["breakdown"], rec["harmony_note"], rec["weather_advice"]))

    db.commit()
    fav_ids = _user_favourite_outfit_ids(db, current_user.id)

    response_outfits = []
    for outfit, breakdown, harmony_note, weather_advice in saved_outfits:
        db.refresh(outfit)
        loaded = (
            db.query(Outfit)
            .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
            .filter(Outfit.id == outfit.id)
            .first()
        )
        serialized = _serialize_outfit(loaded, fav_ids)
        serialized["breakdown"] = breakdown
        serialized["harmony_note"] = harmony_note
        serialized["weather_advice"] = weather_advice
        response_outfits.append(serialized)

    return {
        "outfits": response_outfits,
        "message": result["message"],
        "weather_context": weather_context,
        "total_candidates_evaluated": result["total_candidates_evaluated"],
    }


@router.get("")
def list_outfits(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfits = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.user_id == current_user.id)
        .order_by(Outfit.created_at.desc())
        .limit(30)
        .all()
    )
    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    return {"outfits": [_serialize_outfit(o, fav_ids) for o in outfits]}


@router.get("/favourites/list")
def list_favourites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    favs = (
        db.query(Favourite)
        .options(
            joinedload(Favourite.outfit)
            .joinedload(Outfit.items)
            .joinedload(OutfitItem.clothing)
        )
        .filter(Favourite.user_id == current_user.id)
        .order_by(Favourite.created_at.desc())
        .all()
    )
    fav_ids = {f.outfit_id for f in favs}
    items = []
    for f in favs:
        if f.outfit:
            data = _serialize_outfit(f.outfit, fav_ids)
            data["favourite_id"] = f.id
            data["saved_at"] = f.created_at.isoformat() if f.created_at else None
            items.append(data)
    return {"favourites": items}


@router.post("/capsule")
def build_capsule_packing(
    payload: CapsuleRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    wardrobe: List[Clothing] = (
        db.query(Clothing).filter(Clothing.user_id == current_user.id).all()
    )
    active_weather = payload.weather
    temp_c = None
    weather_context = None
    if payload.use_live_weather:
        weather_context = fetch_weather_for_city(payload.city or current_user.default_city)
        active_weather = weather_context["weather_category"]
        temp_c = weather_context["temperature_c"]

    cap = generate_capsule_wardrobe(
        wardrobe=wardrobe,
        days=payload.days,
        occasions=payload.occasions,
        weather=active_weather,
        style=payload.style,
        temp_c=temp_c,
    )

    if not cap["outfits"]:
        return {
            "capsule_items": [],
            "outfits": [],
            "message": cap["message"],
            "weather_context": weather_context,
        }

    saved = []
    for rec in cap["outfits"]:
        outfit = Outfit(
            user_id=current_user.id,
            outfit_name=rec["outfit_name"],
            occasion=rec["occasion"],
            weather=rec["weather"],
            style=rec["style"],
            score=rec["score"],
            explanation=rec["explanation"],
            colour_palette=json.dumps(rec["colour_palette"]),
        )
        db.add(outfit)
        db.flush()
        for cloth in rec["items"]:
            db.add(OutfitItem(outfit_id=outfit.id, clothing_id=cloth.id))
        saved.append((outfit, rec["breakdown"], rec["harmony_note"], rec["weather_advice"]))

    db.commit()
    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    out_list = []
    for outfit, breakdown, harmony_note, weather_advice in saved:
        loaded = (
            db.query(Outfit)
            .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
            .filter(Outfit.id == outfit.id)
            .first()
        )
        ser = _serialize_outfit(loaded, fav_ids)
        ser["breakdown"] = breakdown
        ser["harmony_note"] = harmony_note
        ser["weather_advice"] = weather_advice
        out_list.append(ser)

    return {
        "capsule_items": [serialize_clothing(c) for c in cap["capsule_items"]],
        "outfits": out_list,
        "message": cap["message"],
        "weather_context": weather_context,
    }


@router.post("/custom", status_code=status.HTTP_201_CREATED)
def create_custom_outfit(
    payload: CustomOutfitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = (
        db.query(Clothing)
        .filter(Clothing.user_id == current_user.id, Clothing.id.in_(payload.item_ids))
        .all()
    )
    if not items:
        raise HTTPException(status_code=400, detail="Please select at least one valid wardrobe item.")

    scored = score_outfit_items(
        items,
        occasion=payload.occasion,
        weather=payload.weather,
        style=payload.style,
    )
    title = (payload.outfit_name or "").strip() or f"Studio Mix: {scored['outfit_name']}"
    outfit = Outfit(
        user_id=current_user.id,
        outfit_name=title,
        occasion=payload.occasion,
        weather=payload.weather,
        style=payload.style,
        score=scored["score"],
        explanation=scored["explanation"],
        colour_palette=json.dumps(scored["colour_palette"]),
    )
    db.add(outfit)
    db.flush()
    for cloth in items:
        db.add(OutfitItem(outfit_id=outfit.id, clothing_id=cloth.id))
    if payload.save_to_favourites:
        db.add(Favourite(user_id=current_user.id, outfit_id=outfit.id))
    db.commit()

    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    loaded = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.id == outfit.id)
        .first()
    )
    serialized = _serialize_outfit(loaded, fav_ids)
    serialized["breakdown"] = scored["breakdown"]
    return {"outfit": serialized, "message": f"Saved custom outfit \"{title}\"."}


@router.get("/{outfit_id}")
def get_outfit_detail(
    outfit_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.id == outfit_id, Outfit.user_id == current_user.id)
        .first()
    )
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found.")
    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    data = _serialize_outfit(outfit, fav_ids)

    # Compute suitable occasions from constituent garments
    occ_set = []
    for it in data["items"]:
        for part in (it.get("occasion") or "").split(","):
            clean = part.strip()
            if clean and clean not in occ_set:
                occ_set.append(clean)
    data["suitable_occasions"] = occ_set or [outfit.occasion]
    return {"outfit": data}


@router.post("/{outfit_id}/favourite", status_code=status.HTTP_201_CREATED)
def save_to_favourites(
    outfit_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = (
        db.query(Outfit)
        .filter(Outfit.id == outfit_id, Outfit.user_id == current_user.id)
        .first()
    )
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found.")

    existing = (
        db.query(Favourite)
        .filter(Favourite.user_id == current_user.id, Favourite.outfit_id == outfit_id)
        .first()
    )
    if existing:
        return {"message": "Already saved in your favourites.", "is_favourite": True}

    fav = Favourite(user_id=current_user.id, outfit_id=outfit_id)
    db.add(fav)
    db.commit()
    return {"message": "Saved outfit to favourites.", "is_favourite": True}


@router.delete("/{outfit_id}/favourite")
def remove_from_favourites(
    outfit_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    fav = (
        db.query(Favourite)
        .filter(Favourite.user_id == current_user.id, Favourite.outfit_id == outfit_id)
        .first()
    )
    if not fav:
        raise HTTPException(status_code=404, detail="Favourite entry not found.")
    db.delete(fav)
    db.commit()
    return {"message": "Removed from favourites.", "is_favourite": False}


@router.post("/{outfit_id}/wear")
def wear_outfit(
    outfit_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.id == outfit_id, Outfit.user_id == current_user.id)
        .first()
    )
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found.")

    updated_names = []
    for link in outfit.items:
        if link.clothing:
            link.clothing.wear_count = (link.clothing.wear_count or 0) + 1
            updated_names.append(link.clothing.clothing_name)
    db.commit()
    return {
        "message": f"Logged today's wear for {outfit.outfit_name}.",
        "updated_items": updated_names,
    }


@router.post("/{outfit_id}/swap")
def swap_outfit_item(
    outfit_id: int,
    payload: SwapItemRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.id == outfit_id, Outfit.user_id == current_user.id)
        .first()
    )
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found.")

    current_items = [link.clothing for link in outfit.items if link.clothing]
    wardrobe = db.query(Clothing).filter(Clothing.user_id == current_user.id).all()

    candidates = find_best_swap_candidates(
        current_items=current_items,
        replace_clothing_id=payload.replace_clothing_id,
        wardrobe=wardrobe,
        occasion=outfit.occasion,
        weather=outfit.weather,
        style=outfit.style,
    )
    if not candidates:
        raise HTTPException(
            status_code=400,
            detail="No other pieces in this category are available in your wardrobe to swap.",
        )

    chosen = candidates[0]
    if payload.preferred_clothing_id is not None:
        match = next(
            (c for c in candidates if c["swapped_in"].id == payload.preferred_clothing_id),
            None,
        )
        if match:
            chosen = match

    # Update outfit items & metadata
    db.query(OutfitItem).filter(OutfitItem.outfit_id == outfit.id).delete()
    for cloth in chosen["items"]:
        db.add(OutfitItem(outfit_id=outfit.id, clothing_id=cloth.id))

    outfit.outfit_name = chosen["outfit_name"]
    outfit.score = chosen["score"]
    outfit.explanation = chosen["explanation"]
    outfit.colour_palette = json.dumps(chosen["colour_palette"])
    db.commit()

    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    loaded = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.id == outfit.id)
        .first()
    )
    serialized = _serialize_outfit(loaded, fav_ids)
    serialized["breakdown"] = chosen["breakdown"]
    serialized["swapped_in"] = serialize_clothing(chosen["swapped_in"])
    serialized["swapped_out"] = serialize_clothing(chosen["swapped_out"])
    serialized["alternatives"] = [
        {
            "item": serialize_clothing(c["swapped_in"]),
            "projected_score": c["score"],
        }
        for c in candidates[:4]
    ]
    return {"outfit": serialized, "message": f"Swapped in {chosen['swapped_in'].clothing_name}."}
