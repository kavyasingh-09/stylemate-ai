from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.tables import Clothing, User
from app.routes.wardrobe import serialize_clothing
from app.services.weather_service import INDIA_STATES, fetch_weather_for_city
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/india-states")
def list_india_states():
    return {"country": "India", "states": INDIA_STATES}


@router.get("")
def get_weather_advice(
    city: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    target_city = (city or current_user.default_city or "Delhi").strip()
    weather = fetch_weather_for_city(target_city)

    wardrobe = db.query(Clothing).filter(Clothing.user_id == current_user.id).all()
    w_cat = weather["weather_category"]

    suggested_items = []
    for item in wardrobe:
        if w_cat == "Cold" and (item.category == "Outerwear" or item.season in ("Winter", "Autumn")):
            suggested_items.append(item)
        elif w_cat == "Rainy" and (item.category in ("Outerwear", "Shoes") and "sandal" not in item.clothing_name.lower()):
            suggested_items.append(item)
        elif w_cat == "Sunny" and item.category != "Outerwear" and item.season in ("Summer", "Spring", "All-Season"):
            suggested_items.append(item)
        elif w_cat == "Cloudy" and item.season in ("All-Season", "Spring", "Autumn"):
            suggested_items.append(item)

    weather["suggested_wardrobe_items"] = [serialize_clothing(i) for i in suggested_items[:4]]
    return weather
