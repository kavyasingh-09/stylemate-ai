import json
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.ai.recommender import generate_outfit_recommendations
from app.database import get_db
from app.models.tables import Clothing, Favourite, Outfit, OutfitItem, User
from app.routes.outfits import _serialize_outfit, _user_favourite_outfit_ids
from app.routes.wardrobe import VALID_CATEGORIES, serialize_clothing
from app.services.weather_service import fetch_weather_for_city
from app.utils.security import get_current_user

router = APIRouter(prefix="/api", tags=["Dashboard & AI Assistant"])


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=500)
    city: Optional[str] = Field(default=None, max_length=100)


@router.get("/dashboard")
def get_dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    hour = datetime.now().hour
    greeting = (
        "Good Morning"
        if hour < 12
        else "Good Afternoon"
        if hour < 17
        else "Good Evening"
    )

    wardrobe: List[Clothing] = (
        db.query(Clothing)
        .filter(Clothing.user_id == current_user.id)
        .order_by(Clothing.created_at.desc())
        .all()
    )
    weather = fetch_weather_for_city(current_user.default_city)

    cat_counts = {cat: 0 for cat in VALID_CATEGORIES}
    for item in wardrobe:
        cat_counts[item.category] = cat_counts.get(item.category, 0) + 1

    fav_ids = _user_favourite_outfit_ids(db, current_user.id)

    # Outfit of the Day: generate fresh weather-matched top look or reuse highest existing
    ootd = None
    if wardrobe:
        rec = generate_outfit_recommendations(
            wardrobe=wardrobe,
            occasion="Casual",
            weather=weather["weather_category"],
            style=current_user.style_preference or "Minimal",
            temp_c=weather["temperature_c"],
            limit=1,
        )
        if rec["recommendations"]:
            top = rec["recommendations"][0]
            # Check if an identical outfit already exists recently to avoid spamming DB
            existing = (
                db.query(Outfit)
                .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
                .filter(Outfit.user_id == current_user.id)
                .order_by(Outfit.created_at.desc())
                .limit(8)
                .all()
            )
            top_sig = tuple(sorted(i.id for i in top["items"]))
            matched = next(
                (o for o in existing if tuple(sorted(l.clothing_id for l in o.items)) == top_sig),
                None,
            )
            if not matched:
                matched = Outfit(
                    user_id=current_user.id,
                    outfit_name=top["outfit_name"],
                    occasion=top["occasion"],
                    weather=top["weather"],
                    style=top["style"],
                    score=top["score"],
                    explanation=top["explanation"],
                    colour_palette=json.dumps(top["colour_palette"]),
                )
                db.add(matched)
                db.flush()
                for cloth in top["items"]:
                    db.add(OutfitItem(outfit_id=matched.id, clothing_id=cloth.id))
                db.commit()
                matched = (
                    db.query(Outfit)
                    .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
                    .filter(Outfit.id == matched.id)
                    .first()
                )
            ootd = _serialize_outfit(matched, fav_ids)
            ootd["breakdown"] = top["breakdown"]

    return {
        "greeting": greeting,
        "user_name": current_user.name,
        "weather": weather,
        "outfit_of_the_day": ootd,
        "wardrobe_summary": {
            "total": len(wardrobe),
            "tops": cat_counts.get("Tops", 0),
            "bottoms": cat_counts.get("Bottoms", 0),
            "shoes": cat_counts.get("Shoes", 0),
            "accessories": cat_counts.get("Accessories", 0),
            "outerwear": cat_counts.get("Outerwear", 0),
            "dresses": cat_counts.get("Dresses", 0),
        },
        "recently_added": [serialize_clothing(i) for i in wardrobe[:6]],
    }


@router.post("/stylist/chat")
def ai_stylist_chat(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = payload.message.strip().lower()
    wardrobe: List[Clothing] = (
        db.query(Clothing).filter(Clothing.user_id == current_user.id).all()
    )
    weather_ctx = fetch_weather_for_city(payload.city or current_user.default_city or "Delhi")

    # Parse occasion intent
    occasion = "Casual"
    for occ in ["College", "Party", "Formal", "Date", "Travel", "Casual"]:
        if occ.lower() in q:
            occasion = occ
            break
    if any(w in q for w in ["office", "interview", "meeting", "work"]):
        occasion = "Formal"
    elif any(w in q for w in ["club", "night", "birthday", "dinner"]):
        occasion = "Party" if "dinner" not in q else "Date"

    # Parse weather intent
    weather = weather_ctx["weather_category"]
    temp_c = weather_ctx["temperature_c"]
    if any(w in q for w in ["rain", "rainy", "wet", "umbrella", "storm"]):
        weather = "Rainy"
        temp_c = 15.0
    elif any(w in q for w in ["cold", "winter", "chilly", "snow", "freezing"]):
        weather = "Cold"
        temp_c = 8.0
    elif any(w in q for w in ["hot", "sunny", "summer", "warm"]):
        weather = "Sunny"
        temp_c = 27.0
    elif any(w in q for w in ["cloudy", "mild", "overcast"]):
        weather = "Cloudy"
        temp_c = 18.0

    # Parse style intent
    style = current_user.style_preference or "Minimal"
    for st in ["Minimal", "Streetwear", "Elegant", "Casual", "Sporty"]:
        if st.lower() in q:
            style = st
            break

    # Check if user mentions a specific garment or colour in their wardrobe (e.g., "white shirt")
    matched_items = []
    for item in wardrobe:
        words = [w for w in f"{item.colour} {item.clothing_type} {item.clothing_name}".lower().split() if len(w) > 2]
        score_hits = sum(1 for w in words if w in q)
        if score_hits >= 2 or (item.colour.lower() in q and item.clothing_type.lower().split()[0] in q):
            matched_items.append((score_hits, item))
    matched_items.sort(key=lambda x: x[0], reverse=True)
    anchor_item = matched_items[0][1] if matched_items else None

    if not wardrobe:
        return {
            "reply": (
                "Your digital wardrobe is currently empty! Upload a few pieces (or load the 10-piece "
                "starter kit in My Wardrobe) and I'll style outfits directly from your closet."
            ),
            "outfits": [],
            "detected_context": {"occasion": occasion, "weather": weather, "style": style},
        }

    rec = generate_outfit_recommendations(
        wardrobe=wardrobe,
        occasion=occasion,
        weather=weather,
        style=style,
        preferred_colour=anchor_item.colour if anchor_item else None,
        temp_c=temp_c,
        limit=6,
        description=payload.message,
    )

    candidates = rec["recommendations"]
    if anchor_item:
        with_anchor = [c for c in candidates if any(i.id == anchor_item.id for i in c["items"])]
        if with_anchor:
            candidates = with_anchor

    top_picks = candidates[:2]
    if not top_picks:
        return {
            "reply": rec.get("message") or "Add Tops, Bottoms, and Shoes so I can assemble complete outfits.",
            "outfits": [],
            "detected_context": {"occasion": occasion, "weather": weather, "style": style},
        }

    fav_ids = _user_favourite_outfit_ids(db, current_user.id)
    saved_outfits = []
    for pick in top_picks:
        outfit = Outfit(
            user_id=current_user.id,
            outfit_name=pick["outfit_name"],
            occasion=pick["occasion"],
            weather=pick["weather"],
            style=pick["style"],
            score=pick["score"],
            explanation=pick["explanation"],
            colour_palette=json.dumps(pick["colour_palette"]),
        )
        db.add(outfit)
        db.flush()
        for cloth in pick["items"]:
            db.add(OutfitItem(outfit_id=outfit.id, clothing_id=cloth.id))
        saved_outfits.append((outfit, pick["breakdown"]))
    db.commit()

    out_serialized = []
    for outfit, breakdown in saved_outfits:
        loaded = (
            db.query(Outfit)
            .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
            .filter(Outfit.id == outfit.id)
            .first()
        )
        ser = _serialize_outfit(loaded, fav_ids)
        ser["breakdown"] = breakdown
        out_serialized.append(ser)

    lead = out_serialized[0]
    anchor_note = (
        f"Centered around your **{anchor_item.clothing_name}**, "
        if anchor_item
        else ""
    )
    reply_text = (
        f"{anchor_note}for a **{occasion}** setting in **{weather}** weather "
        f"({weather_ctx['temperature_c']}°C in {weather_ctx['city']}), I recommend **{lead['outfit_name']}** "
        f"({lead['score']}% match). {lead['explanation']}"
    )

    return {
        "reply": reply_text,
        "outfits": out_serialized,
        "detected_context": {
            "occasion": occasion,
            "weather": weather,
            "style": style,
            "anchor_item": anchor_item.clothing_name if anchor_item else None,
        },
    }
