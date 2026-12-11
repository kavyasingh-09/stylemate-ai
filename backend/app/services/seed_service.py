import json
import uuid
from pathlib import Path
from typing import List

from PIL import Image, ImageDraw
from sqlalchemy.orm import Session

from app.ai.vision import vision_pipeline
from app.models.tables import Clothing
from config import settings

STARTER_PIECES = [
    {
        "name": "Crisp White Oversized Shirt",
        "category": "Tops",
        "clothing_type": "Oversized Shirt",
        "colour": "White",
        "rgb": (244, 243, 239),
        "accent": (215, 212, 206),
        "season": "All-Season",
        "occasion": "College, Casual, Formal",
        "shape": "shirt",
    },
    {
        "name": "Lavender Knit Cardigan",
        "category": "Outerwear",
        "clothing_type": "Cardigan",
        "colour": "Lavender",
        "rgb": (185, 167, 232),
        "accent": (150, 130, 202),
        "season": "Autumn",
        "occasion": "College, Casual, Date",
        "shape": "jacket",
    },
    {
        "name": "Black Tailored Jeans",
        "category": "Bottoms",
        "clothing_type": "Denim Jeans",
        "colour": "Black",
        "rgb": (32, 33, 38),
        "accent": (64, 66, 74),
        "season": "All-Season",
        "occasion": "College, Casual, Party",
        "shape": "pants",
    },
    {
        "name": "White Leather Sneakers",
        "category": "Shoes",
        "clothing_type": "Sneakers",
        "colour": "White",
        "rgb": (245, 245, 242),
        "accent": (205, 204, 198),
        "season": "All-Season",
        "occasion": "College, Casual, Travel, Sporty",
        "shape": "shoe",
    },
    {
        "name": "Beige Classic Trench Coat",
        "category": "Outerwear",
        "clothing_type": "Trench Coat",
        "colour": "Beige",
        "rgb": (212, 194, 166),
        "accent": (166, 146, 118),
        "season": "Autumn",
        "occasion": "Formal, Travel, Date",
        "shape": "coat",
    },
    {
        "name": "Navy Tailored Trousers",
        "category": "Bottoms",
        "clothing_type": "Trousers",
        "colour": "Navy",
        "rgb": (32, 46, 78),
        "accent": (56, 74, 112),
        "season": "All-Season",
        "occasion": "Formal, Date, College",
        "shape": "pants",
    },
    {
        "name": "Charcoal Minimalist Tee",
        "category": "Tops",
        "clothing_type": "T-Shirt",
        "colour": "Charcoal",
        "rgb": (60, 62, 68),
        "accent": (90, 92, 98),
        "season": "Summer",
        "occasion": "Casual, College, Sporty",
        "shape": "tee",
    },
    {
        "name": "Burgundy Satin Midi Dress",
        "category": "Dresses",
        "clothing_type": "Midi Dress",
        "colour": "Burgundy",
        "rgb": (118, 34, 52),
        "accent": (152, 56, 76),
        "season": "Spring",
        "occasion": "Party, Date, Formal",
        "shape": "dress",
    },
    {
        "name": "Brown Leather Loafers",
        "category": "Shoes",
        "clothing_type": "Loafers",
        "colour": "Brown",
        "rgb": (108, 70, 44),
        "accent": (146, 102, 70),
        "season": "All-Season",
        "occasion": "Formal, Date, College",
        "shape": "shoe",
    },
    {
        "name": "Camel Structured Tote Bag",
        "category": "Accessories",
        "clothing_type": "Tote Bag",
        "colour": "Camel",
        "rgb": (194, 152, 104),
        "accent": (154, 114, 72),
        "season": "All-Season",
        "occasion": "College, Casual, Travel, Formal",
        "shape": "bag",
    },
]


def _render_studio_garment(path: Path, shape: str, rgb: tuple, accent: tuple) -> None:
    """Create a clean studio flat-lay garment image on a warm off-white backdrop."""
    img = Image.new("RGB", (480, 560), (242, 240, 236))
    draw = ImageDraw.Draw(img)

    if shape in ("shirt", "tee"):
        body = [(145, 115), (335, 115), (350, 430), (130, 430)]
        l_sleeve = [(145, 115), (65, 210), (98, 252), (142, 195)]
        r_sleeve = [(335, 115), (415, 210), (382, 252), (338, 195)]
        if shape == "shirt":
            l_sleeve = [(145, 115), (58, 335), (96, 355), (145, 195)]
            r_sleeve = [(335, 115), (422, 335), (384, 355), (335, 195)]
        draw.polygon(l_sleeve, fill=rgb, outline=accent)
        draw.polygon(r_sleeve, fill=rgb, outline=accent)
        draw.polygon(body, fill=rgb, outline=accent)
        draw.arc([195, 92, 285, 145], 0, 180, fill=accent, width=4)
        if shape == "shirt":
            draw.line([(240, 130), (240, 425)], fill=accent, width=3)
    elif shape in ("jacket", "coat"):
        top_y, bot_y = (100, 470) if shape == "coat" else (110, 420)
        draw.polygon([(140, top_y), (58, 350), (102, 365), (145, 195)], fill=rgb, outline=accent)
        draw.polygon([(340, top_y), (422, 350), (378, 365), (335, 195)], fill=rgb, outline=accent)
        draw.polygon([(140, top_y), (340, top_y), (358, bot_y), (122, bot_y)], fill=rgb, outline=accent)
        draw.polygon([(195, top_y), (240, 195), (285, top_y)], fill=(242, 240, 236), outline=accent)
        draw.line([(240, 195), (240, bot_y)], fill=accent, width=3)
    elif shape == "pants":
        draw.rectangle([140, 95, 340, 175], fill=rgb, outline=accent)
        draw.polygon([(140, 170), (235, 170), (220, 475), (132, 475)], fill=rgb, outline=accent)
        draw.polygon([(245, 170), (340, 170), (348, 475), (260, 475)], fill=rgb, outline=accent)
    elif shape == "dress":
        draw.polygon([(170, 95), (310, 95), (295, 225), (185, 225)], fill=rgb, outline=accent)
        draw.polygon([(185, 225), (295, 225), (365, 480), (115, 480)], fill=rgb, outline=accent)
        draw.arc([205, 80, 275, 125], 0, 180, fill=(242, 240, 236), width=8)
    elif shape == "shoe":
        draw.rounded_rectangle([85, 270, 395, 355], radius=34, fill=rgb, outline=accent, width=3)
        draw.polygon([(115, 280), (210, 195), (290, 245), (380, 285), (380, 325), (105, 325)], fill=rgb, outline=accent)
        draw.rectangle([85, 332, 395, 362], fill=accent)
    elif shape == "bag":
        draw.arc([175, 95, 305, 235], 180, 360, fill=accent, width=14)
        draw.rounded_rectangle([115, 185, 365, 445], radius=24, fill=rgb, outline=accent, width=4)
        draw.line([(115, 255), (365, 255)], fill=accent, width=3)

    img.save(path, format="PNG")


def seed_starter_wardrobe(db: Session, user_id: int) -> List[Clothing]:
    user_dir = settings.UPLOAD_DIR / f"user_{user_id}"
    user_dir.mkdir(parents=True, exist_ok=True)
    created: List[Clothing] = []

    for piece in STARTER_PIECES:
        filename = f"starter_{uuid.uuid4().hex[:10]}.png"
        full_path = user_dir / filename
        _render_studio_garment(full_path, piece["shape"], piece["rgb"], piece["accent"])

        # Run real OpenCV + KMeans + MobileNetV2 pipeline for genuine embeddings & colour hex
        analysis = vision_pipeline.analyze_image(full_path)

        item = Clothing(
            user_id=user_id,
            image_path=f"uploads/user_{user_id}/{filename}",
            clothing_name=piece["name"],
            category=piece["category"],
            clothing_type=piece["clothing_type"],
            colour=piece["colour"],
            colour_hex=analysis["colour_hex"],
            secondary_colour=analysis["secondary_colour"],
            season=piece["season"],
            occasion=piece["occasion"],
            ai_labels=json.dumps(analysis["ai_labels"]),
            embedding=analysis["embedding"],
            wear_count=0,
        )
        db.add(item)
        created.append(item)

    db.commit()
    for item in created:
        db.refresh(item)
    return created
