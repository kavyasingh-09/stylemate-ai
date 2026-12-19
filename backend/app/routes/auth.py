from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.tables import Clothing, Favourite, User
from app.utils.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=4, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    style_preference: str = Field(default="Minimal", max_length=60)
    default_city: str = Field(default="Delhi", max_length=100)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=4, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    style_preference: Optional[str] = Field(default=None, max_length=60)
    default_city: Optional[str] = Field(default=None, max_length=100)


def _serialize_user(user: User, db: Session) -> dict:
    wardrobe_count = db.query(Clothing).filter(Clothing.user_id == user.id).count()
    favourites_count = db.query(Favourite).filter(Favourite.user_id == user.id).count()
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "style_preference": user.style_preference,
        "default_city": user.default_city,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "wardrobe_count": wardrobe_count,
        "favourites_count": favourites_count,
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    if "@" not in email_norm or "." not in email_norm.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        name=payload.name.strip(),
        email=email_norm,
        password_hash=hash_password(payload.password),
        style_preference=payload.style_preference.strip() or "Minimal",
        default_city=payload.default_city.strip() or "London",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user, db)}


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user.id, user.email)
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user, db)}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {"user": _serialize_user(current_user, db)}


@router.put("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.name is not None:
        current_user.name = payload.name.strip()
    if payload.style_preference is not None:
        current_user.style_preference = payload.style_preference.strip()
    if payload.default_city is not None:
        current_user.default_city = payload.default_city.strip()
    db.commit()
    db.refresh(current_user)
    return {"user": _serialize_user(current_user, db)}


@router.post("/logout")
def logout():
    return {"message": "Logged out successfully."}


@router.post("/demo")
def demo_guest_login(db: Session = Depends(get_db)):
    """One-click guest demo session with a pre-seeded AI-analyzed wardrobe and looks."""
    import json
    from datetime import datetime, timedelta
    from app.ai.recommender import generate_outfit_recommendations
    from app.models.tables import Outfit, OutfitItem, PlannedOutfit
    from app.services.seed_service import seed_starter_wardrobe

    demo_email = "demo@stylemate.ai"
    user = db.query(User).filter(User.email == demo_email).first()
    if not user:
        user = User(
            name="Guest Stylist",
            email=demo_email,
            password_hash=hash_password("stylemate-demo-guest"),
            style_preference="Minimal",
            default_city="Delhi",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    elif (user.default_city or "").strip().lower() == "london":
        user.default_city = "Delhi"
        db.commit()
        db.refresh(user)

    wardrobe_items = db.query(Clothing).filter(Clothing.user_id == user.id).all()
    if len(wardrobe_items) == 0:
        wardrobe_items = seed_starter_wardrobe(db, user.id)

    existing_outfits = db.query(Outfit).filter(Outfit.user_id == user.id).all()
    if len(existing_outfits) == 0 and wardrobe_items:
        rec_res = generate_outfit_recommendations(
            wardrobe=wardrobe_items,
            occasion="College",
            weather="Cloudy",
            style="Minimal",
            limit=3,
        )
        created_outfits = []
        for rec in rec_res.get("recommendations", []):
            outfit = Outfit(
                user_id=user.id,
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
            created_outfits.append(outfit)

        if created_outfits:
            db.add(Favourite(user_id=user.id, outfit_id=created_outfits[0].id))
            today = datetime.now().date()
            for idx, out in enumerate(created_outfits[:2]):
                db.add(
                    PlannedOutfit(
                        user_id=user.id,
                        outfit_id=out.id,
                        plan_date=(today + timedelta(days=idx)).isoformat(),
                        note="Demo planned look",
                    )
                )
        db.commit()

    token = create_access_token(user.id, user.email)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _serialize_user(user, db),
    }
