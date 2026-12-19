import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.database import Base, engine
from app.routes import (
    analytics,
    assistant,
    auth,
    moodboard,
    outfits,
    planner,
    wardrobe,
    weather,
)
from config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)


def _ensure_sqlite_migrations() -> None:
    """Safely add new columns to existing SQLite databases without losing user data."""
    if not settings.DATABASE_URL.startswith("sqlite"):
        return
    with engine.connect() as conn:
        cols = [row[1] for row in conn.execute(text("PRAGMA table_info(clothing)")).fetchall()]
        if cols and "is_favourite" not in cols:
            conn.execute(
                text("ALTER TABLE clothing ADD COLUMN is_favourite BOOLEAN NOT NULL DEFAULT 0")
            )
            conn.commit()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="AI-powered digital wardrobe and outfit recommendation platform.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Create database tables & run lightweight column migrations
    Base.metadata.create_all(bind=engine)
    _ensure_sqlite_migrations()

    # Serve uploaded garment images
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")

    # Register API routers
    app.include_router(auth.router)
    app.include_router(wardrobe.router)
    app.include_router(outfits.router)
    app.include_router(weather.router)
    app.include_router(analytics.router)
    app.include_router(planner.router)
    app.include_router(moodboard.router)
    app.include_router(assistant.router)

    @app.get("/api/health")
    def health_check():
        return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}

    return app
