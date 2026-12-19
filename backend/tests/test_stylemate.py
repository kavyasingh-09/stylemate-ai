import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

from app.ai.recommender import (
    find_best_swap_candidates,
    generate_capsule_wardrobe,
    generate_outfit_recommendations,
)
from app.ai.vision import vision_pipeline
from app.models.tables import Clothing
from app.services.weather_service import INDIA_STATES, resolve_india_location
from app.utils.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def _mock_clothing(
    item_id: int,
    name: str,
    category: str,
    clothing_type: str,
    colour: str,
    colour_hex: str,
    season: str = "All-Season",
    occasion: str = "Casual, College",
) -> Clothing:
    return Clothing(
        id=item_id,
        user_id=1,
        image_path=f"uploads/user_1/mock_{item_id}.png",
        clothing_name=name,
        category=category,
        clothing_type=clothing_type,
        colour=colour,
        colour_hex=colour_hex,
        season=season,
        occasion=occasion,
        wear_count=0,
    )


class TestSecurity(unittest.TestCase):
    def test_password_hash_and_verify(self):
        hashed = hash_password("my-secret-pass")
        self.assertTrue(verify_password("my-secret-pass", hashed))
        self.assertFalse(verify_password("wrong-pass", hashed))

    def test_jwt_roundtrip(self):
        token = create_access_token(42, "kavya@stylemate.ai")
        payload = decode_access_token(token)
        self.assertIsNotNone(payload)
        self.assertEqual(payload["sub"], "42")
        self.assertEqual(payload["email"], "kavya@stylemate.ai")


class TestIndiaWeatherResolution(unittest.TestCase):
    def test_all_36_states_and_uts_present(self):
        self.assertEqual(len(INDIA_STATES), 36)

    def test_state_and_city_resolution(self):
        mh = resolve_india_location("Maharashtra")
        self.assertEqual(mh["capital"], "Mumbai")
        ka = resolve_india_location("Bangalore")
        self.assertEqual(ka["state"], "Karnataka")
        legacy = resolve_india_location("London")
        self.assertEqual(legacy["state"], "Delhi")


class TestVisionPipeline(unittest.TestCase):
    def test_dominant_colour_and_studio_cutout(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            src = Path(tmpdir) / "shirt.png"
            cut = Path(tmpdir) / "cutout.png"

            img = Image.new("RGB", (240, 300), (244, 244, 242))
            draw = ImageDraw.Draw(img)
            draw.rectangle([60, 60, 180, 240], fill=(185, 167, 232))
            img.save(src, format="PNG")

            raw = cv2.imread(str(src), cv2.IMREAD_UNCHANGED)
            rgb, mask = vision_pipeline._extract_foreground_mask(raw)
            colours = vision_pipeline.extract_dominant_colours(rgb, mask)
            self.assertEqual(colours["primary_colour"], "Lavender")

            ok = vision_pipeline.create_studio_cutout(rgb, mask, cut)
            self.assertTrue(ok)
            self.assertTrue(cut.exists())


class TestOutfitRecommender(unittest.TestCase):
    def setUp(self):
        self.wardrobe = [
            _mock_clothing(1, "White Oversized Shirt", "Tops", "Oversized Shirt", "White", "#F4F4F0", "All-Season", "College, Casual, Formal"),
            _mock_clothing(2, "Charcoal Tee", "Tops", "T-Shirt", "Charcoal", "#3A3C42", "Summer", "Casual, College"),
            _mock_clothing(3, "Black Denim Jeans", "Bottoms", "Denim Jeans", "Black", "#18181B", "All-Season", "College, Casual, Party"),
            _mock_clothing(4, "Navy Trousers", "Bottoms", "Trousers", "Navy", "#1C2A4A", "All-Season", "Formal, Date"),
            _mock_clothing(5, "White Sneakers", "Shoes", "Sneakers", "White", "#F4F4F0", "All-Season", "College, Casual, Travel"),
            _mock_clothing(6, "Beige Trench Coat", "Outerwear", "Trench Coat", "Beige", "#D6C4A8", "Autumn", "Formal, Travel, Cold"),
            _mock_clothing(7, "Lavender Cardigan", "Outerwear", "Cardigan", "Lavender", "#B9A7E8", "Winter", "College, Casual"),
        ]

    def test_generate_recommendations(self):
        res = generate_outfit_recommendations(
            wardrobe=self.wardrobe,
            occasion="College",
            weather="Cold",
            style="Minimal",
            limit=3,
        )
        self.assertGreaterEqual(len(res["recommendations"]), 3)
        top = res["recommendations"][0]
        self.assertTrue(any(i.category == "Outerwear" for i in top["items"]))

    def test_swap_item(self):
        res = generate_outfit_recommendations(self.wardrobe, occasion="College", weather="Sunny", limit=1)
        current = res["recommendations"][0]["items"]
        top_item = next(i for i in current if i.category == "Tops")
        swaps = find_best_swap_candidates(current, top_item.id, self.wardrobe, occasion="College")
        self.assertGreaterEqual(len(swaps), 1)
        self.assertNotEqual(swaps[0]["swapped_in"].id, top_item.id)

    def test_capsule_packing(self):
        cap = generate_capsule_wardrobe(self.wardrobe, days=3, occasions=["Travel", "Casual"], weather="Cloudy")
        self.assertGreaterEqual(len(cap["outfits"]), 2)
        self.assertLessEqual(len(cap["capsule_items"]), 9)


if __name__ == "__main__":
    unittest.main()
