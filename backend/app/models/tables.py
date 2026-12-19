from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    style_preference = Column(String(60), default="Minimal", nullable=False)
    default_city = Column(String(100), default="London", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    clothing_items = relationship(
        "Clothing", back_populates="owner", cascade="all, delete-orphan"
    )
    outfits = relationship(
        "Outfit", back_populates="owner", cascade="all, delete-orphan"
    )
    favourites = relationship(
        "Favourite", back_populates="user", cascade="all, delete-orphan"
    )
    planned_outfits = relationship(
        "PlannedOutfit", back_populates="user", cascade="all, delete-orphan"
    )
    moodboard_items = relationship(
        "MoodboardItem", back_populates="user", cascade="all, delete-orphan"
    )


class Clothing(Base):
    __tablename__ = "clothing"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    image_path = Column(String(500), nullable=False)
    clothing_name = Column(String(150), nullable=False)
    category = Column(String(60), nullable=False, index=True)
    clothing_type = Column(String(80), default="Casual Piece", nullable=False)
    colour = Column(String(60), nullable=False, index=True)
    colour_hex = Column(String(20), default="#242424", nullable=False)
    secondary_colour = Column(String(60), nullable=True)
    season = Column(String(60), nullable=False, default="All-Season")
    occasion = Column(String(180), nullable=False, default="Casual")
    ai_labels = Column(Text, nullable=True)  # JSON string of detected predictions
    embedding = Column(Text, nullable=True)  # JSON string of normalized feature vector
    wear_count = Column(Integer, default=0, nullable=False)
    is_favourite = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    owner = relationship("User", back_populates="clothing_items")
    outfit_links = relationship(
        "OutfitItem", back_populates="clothing", cascade="all, delete-orphan"
    )


class Outfit(Base):
    __tablename__ = "outfits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    outfit_name = Column(String(180), nullable=False)
    occasion = Column(String(80), nullable=False, default="Casual")
    weather = Column(String(80), nullable=False, default="Sunny")
    style = Column(String(80), nullable=False, default="Minimal")
    score = Column(Float, nullable=False, default=85.0)
    explanation = Column(Text, nullable=False, default="")
    colour_palette = Column(Text, nullable=True)  # JSON list of colours
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    owner = relationship("User", back_populates="outfits")
    items = relationship(
        "OutfitItem", back_populates="outfit", cascade="all, delete-orphan"
    )
    favourites = relationship(
        "Favourite", back_populates="outfit", cascade="all, delete-orphan"
    )
    planned_outfits = relationship(
        "PlannedOutfit", back_populates="outfit", cascade="all, delete-orphan"
    )


class OutfitItem(Base):
    __tablename__ = "outfit_items"

    id = Column(Integer, primary_key=True, index=True)
    outfit_id = Column(Integer, ForeignKey("outfits.id", ondelete="CASCADE"), nullable=False, index=True)
    clothing_id = Column(Integer, ForeignKey("clothing.id", ondelete="CASCADE"), nullable=False, index=True)

    outfit = relationship("Outfit", back_populates="items")
    clothing = relationship("Clothing", back_populates="outfit_links")


class Favourite(Base):
    __tablename__ = "favourites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    outfit_id = Column(Integer, ForeignKey("outfits.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="favourites")
    outfit = relationship("Outfit", back_populates="favourites")


class PlannedOutfit(Base):
    __tablename__ = "planned_outfits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    outfit_id = Column(Integer, ForeignKey("outfits.id", ondelete="CASCADE"), nullable=False, index=True)
    plan_date = Column(String(20), nullable=False, index=True)  # YYYY-MM-DD
    note = Column(String(200), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="planned_outfits")
    outfit = relationship("Outfit", back_populates="planned_outfits")


class MoodboardItem(Base):
    __tablename__ = "moodboard_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    image_url = Column(String(500), nullable=True)
    category = Column(String(60), default="Outfit", nullable=False)
    collection_name = Column(String(80), default="Minimal", nullable=False)
    palette_json = Column(Text, nullable=True)
    note = Column(Text, nullable=True)
    aspect_ratio = Column(String(20), default="portrait", nullable=False)
    is_saved = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="moodboard_items")
