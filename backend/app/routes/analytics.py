from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.tables import Clothing, Favourite, Outfit, OutfitItem, User
from app.routes.wardrobe import VALID_CATEGORIES, serialize_clothing
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("")
def get_wardrobe_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = db.query(Clothing).filter(Clothing.user_id == current_user.id).all()
    outfits = (
        db.query(Outfit)
        .options(joinedload(Outfit.items).joinedload(OutfitItem.clothing))
        .filter(Outfit.user_id == current_user.id)
        .all()
    )
    favourites = db.query(Favourite).filter(Favourite.user_id == current_user.id).all()
    fav_outfit_ids = {f.outfit_id for f in favourites}

    cat_counter = Counter(i.category for i in items)
    category_distribution = [
        {"category": cat, "count": cat_counter.get(cat, 0)}
        for cat in VALID_CATEGORIES
    ]

    colour_counter = Counter(i.colour for i in items)
    colour_hex_map = {i.colour: i.colour_hex for i in items}
    favourite_colours = [
        {"colour": col, "count": cnt, "hex": colour_hex_map.get(col, "#242424")}
        for col, cnt in colour_counter.most_common(8)
    ]

    season_counter = Counter(i.season for i in items)
    season_distribution = [
        {"season": s, "count": c} for s, c in season_counter.most_common()
    ]

    # Most frequently worn / used items (fallback to outfit appearances if wear_count is 0)
    outfit_appearances = Counter()
    for o in outfits:
        for link in o.items:
            outfit_appearances[link.clothing_id] += 1

    sorted_by_usage = sorted(
        items,
        key=lambda i: (i.wear_count or 0, outfit_appearances.get(i.id, 0)),
        reverse=True,
    )
    most_frequently_used = [
        {
            **serialize_clothing(i),
            "usage_score": (i.wear_count or 0) + outfit_appearances.get(i.id, 0),
            "outfit_appearances": outfit_appearances.get(i.id, 0),
        }
        for i in sorted_by_usage[:5]
    ]

    # Popular outfit combinations (prioritize favourited + highest AI score)
    sorted_outfits = sorted(
        outfits,
        key=lambda o: (1 if o.id in fav_outfit_ids else 0, o.score),
        reverse=True,
    )
    popular_combinations = []
    seen_names = set()
    for o in sorted_outfits:
        if o.outfit_name in seen_names:
            continue
        seen_names.add(o.outfit_name)
        popular_combinations.append(
            {
                "id": o.id,
                "outfit_name": o.outfit_name,
                "occasion": o.occasion,
                "style": o.style,
                "weather": o.weather,
                "score": o.score,
                "is_favourite": o.id in fav_outfit_ids,
                "items": [
                    serialize_clothing(link.clothing)
                    for link in o.items
                    if link.clothing
                ],
            }
        )
        if len(popular_combinations) >= 4:
            break

    covered_cats = sum(1 for c in VALID_CATEGORIES if cat_counter.get(c, 0) > 0)
    readiness = min(100, round((covered_cats / 5.0) * 60 + min(len(items), 12) / 12.0 * 40))

    return {
        "total_items": len(items),
        "total_outfits": len(outfits),
        "total_favourites": len(favourites),
        "wardrobe_readiness": readiness,
        "category_distribution": category_distribution,
        "favourite_colours": favourite_colours,
        "season_distribution": season_distribution,
        "most_frequently_used": most_frequently_used,
        "popular_combinations": popular_combinations,
    }
