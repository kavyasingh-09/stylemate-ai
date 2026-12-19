from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.tables import Favourite, Outfit, OutfitItem, PlannedOutfit, User
from app.routes.outfits import _serialize_outfit
from app.services.weather_service import fetch_weekly_forecast
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/planner", tags=["Weekly Planner"])


class PlanOutfitRequest(BaseModel):
    outfit_id: int
    plan_date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    note: Optional[str] = Field(default=None, max_length=200)


@router.get("")
def get_weekly_planner(
    city: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    target_city = (city or current_user.default_city or "Delhi").strip()
    forecast = fetch_weekly_forecast(target_city)

    planned_rows = (
        db.query(PlannedOutfit)
        .options(
            joinedload(PlannedOutfit.outfit)
            .joinedload(Outfit.items)
            .joinedload(OutfitItem.clothing)
        )
        .filter(PlannedOutfit.user_id == current_user.id)
        .all()
    )
    fav_ids = {
        r[0]
        for r in db.query(Favourite.outfit_id)
        .filter(Favourite.user_id == current_user.id)
        .all()
    }

    by_date = {}
    for row in planned_rows:
        if row.outfit:
            by_date[row.plan_date] = {
                "id": row.id,
                "plan_date": row.plan_date,
                "note": row.note,
                "outfit": _serialize_outfit(row.outfit, fav_ids),
            }

    days_with_plans = []
    for day in forecast["days"]:
        days_with_plans.append({**day, "planned": by_date.get(day["date"])})

    return {
        "city": forecast["city"],
        "state": forecast.get("state", ""),
        "country": forecast["country"],
        "source": forecast["source"],
        "days": days_with_plans,
    }


@router.post("")
def assign_planned_outfit(
    payload: PlanOutfitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    outfit = (
        db.query(Outfit)
        .filter(Outfit.id == payload.outfit_id, Outfit.user_id == current_user.id)
        .first()
    )
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found.")

    existing = (
        db.query(PlannedOutfit)
        .filter(
            PlannedOutfit.user_id == current_user.id,
            PlannedOutfit.plan_date == payload.plan_date,
        )
        .first()
    )
    if existing:
        existing.outfit_id = outfit.id
        existing.note = payload.note
    else:
        db.add(
            PlannedOutfit(
                user_id=current_user.id,
                outfit_id=outfit.id,
                plan_date=payload.plan_date,
                note=payload.note,
            )
        )
    db.commit()
    return {"message": f"Scheduled {outfit.outfit_name} for {payload.plan_date}."}


@router.delete("/{plan_date}")
def remove_planned_outfit(
    plan_date: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(PlannedOutfit)
        .filter(
            PlannedOutfit.user_id == current_user.id,
            PlannedOutfit.plan_date == plan_date,
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="No outfit scheduled for this date.")
    db.delete(row)
    db.commit()
    return {"message": f"Cleared outfit plan for {plan_date}."}
