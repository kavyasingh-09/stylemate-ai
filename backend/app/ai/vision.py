import json
import logging
import os
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
from sklearn.cluster import KMeans

from config import settings

os.environ.setdefault("KERAS_HOME", str(settings.BASE_DIR / ".keras_cache"))
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

logger = logging.getLogger(__name__)

# Curated fashion palette with reference RGB values (converted to CIELAB at runtime)
FASHION_COLOURS: Dict[str, Tuple[int, int, int]] = {
    "Black": (24, 24, 27),
    "Charcoal": (58, 60, 66),
    "Grey": (140, 144, 150),
    "White": (244, 244, 240),
    "Ivory": (236, 229, 214),
    "Beige": (214, 196, 168),
    "Camel": (193, 154, 107),
    "Brown": (110, 74, 48),
    "Navy": (28, 42, 74),
    "Denim": (72, 106, 148),
    "Blue": (48, 102, 190),
    "Light Blue": (146, 188, 226),
    "Lavender": (185, 167, 232),
    "Purple": (114, 72, 168),
    "Pink": (224, 148, 174),
    "Red": (188, 44, 52),
    "Burgundy": (116, 32, 48),
    "Olive": (104, 114, 68),
    "Green": (54, 126, 78),
    "Yellow": (226, 192, 72),
    "Orange": (216, 114, 52),
}

# Mapping from ImageNet class labels to (Category, Clothing Type, Default Season, Default Occasion)
IMAGENET_GARMENT_MAP: Dict[str, Tuple[str, str, str, str]] = {
    # Tops
    "jersey": ("Tops", "T-Shirt", "Summer", "Casual, College"),
    "t-shirt": ("Tops", "T-Shirt", "Summer", "Casual, College"),
    "tee_shirt": ("Tops", "T-Shirt", "Summer", "Casual, College"),
    "sweatshirt": ("Tops", "Sweatshirt", "Autumn", "Casual, College"),
    "polo_shirt": ("Tops", "Polo Shirt", "Spring", "Casual, College"),
    "dress_shirt": ("Tops", "Button-Down Shirt", "All-Season", "Formal, Date"),
    "pajama": ("Tops", "Lounge Top", "All-Season", "Casual"),
    "brassiere": ("Tops", "Crop Top", "Summer", "Party, Casual"),
    "maillot": ("Tops", "Fitted Top", "Summer", "Sporty, Party"),
    "bikini": ("Tops", "Summer Top", "Summer", "Travel, Casual"),
    "apron": ("Tops", "Tunic Top", "Spring", "Casual"),
    "vestment": ("Tops", "Tailored Blouse", "All-Season", "Formal"),
    # Bottoms
    "jean": ("Bottoms", "Denim Jeans", "All-Season", "Casual, College"),
    "miniskirt": ("Bottoms", "Mini Skirt", "Summer", "Party, Date"),
    "hoopskirt": ("Bottoms", "Midi Skirt", "Spring", "Party, Date"),
    "overskirt": ("Bottoms", "Flowy Skirt", "Spring", "Date, Casual"),
    "sarong": ("Bottoms", "Wrap Skirt", "Summer", "Travel, Casual"),
    "swimming_trunks": ("Bottoms", "Casual Shorts", "Summer", "Casual, Sporty"),
    "diaper": ("Bottoms", "Shorts", "Summer", "Casual"),
    # Dresses
    "gown": ("Dresses", "Evening Dress", "All-Season", "Party, Date"),
    "abaya": ("Dresses", "Maxi Dress", "All-Season", "Elegant, Casual"),
    "kimono": ("Dresses", "Wrap Dress", "Spring", "Date, Party"),
    # Outerwear
    "trench_coat": ("Outerwear", "Trench Coat", "Autumn", "Formal, Travel"),
    "fur_coat": ("Outerwear", "Winter Coat", "Winter", "Party, Date"),
    "lab_coat": ("Outerwear", "Longline Coat", "Autumn", "Formal, College"),
    "cardigan": ("Outerwear", "Cardigan", "Autumn", "College, Casual"),
    "suit": ("Outerwear", "Tailored Blazer", "All-Season", "Formal, Date"),
    "bulletproof_vest": ("Outerwear", "Utility Vest", "Autumn", "Streetwear, Casual"),
    "poncho": ("Outerwear", "Knit Poncho", "Autumn", "Travel, Casual"),
    "cloak": ("Outerwear", "Cape Coat", "Winter", "Formal, Date"),
    "feather_boa": ("Outerwear", "Statement Wrap", "Winter", "Party"),
    "academic_gown": ("Outerwear", "Draped Coat", "Autumn", "Formal"),
    "wool": ("Outerwear", "Knit Pullover", "Winter", "Casual, College"),
    "velvet": ("Outerwear", "Velvet Jacket", "Winter", "Party, Date"),
    "stole": ("Outerwear", "Shawl", "Winter", "Formal, Date"),
    # Shoes
    "running_shoe": ("Shoes", "Sneakers", "All-Season", "Casual, Sporty, College"),
    "loafer": ("Shoes", "Loafers", "All-Season", "Formal, College"),
    "sandal": ("Shoes", "Sandals", "Summer", "Casual, Travel"),
    "clog": ("Shoes", "Mules", "Spring", "Casual"),
    "cowboy_boot": ("Shoes", "Ankle Boots", "Autumn", "Date, Party"),
    "sock": ("Shoes", "Knit Socks", "Winter", "Casual"),
    "christmas_stocking": ("Shoes", "High-Top Boots", "Winter", "Casual"),
    # Accessories
    "sunglass": ("Accessories", "Sunglasses", "Summer", "Travel, Casual"),
    "sunglasses": ("Accessories", "Sunglasses", "Summer", "Travel, Casual"),
    "backpack": ("Accessories", "Backpack", "All-Season", "College, Travel"),
    "handbag": ("Accessories", "Tote Bag", "All-Season", "Casual, Date"),
    "purse": ("Accessories", "Crossbody Bag", "All-Season", "Party, Date"),
    "wallet": ("Accessories", "Clutch Bag", "All-Season", "Party, Formal"),
    "mailbag": ("Accessories", "Messenger Bag", "All-Season", "College, Travel"),
    "bow_tie": ("Accessories", "Bow Tie", "All-Season", "Formal, Party"),
    "windsor_tie": ("Accessories", "Silk Tie", "All-Season", "Formal"),
    "neck_brace": ("Accessories", "Neck Scarf", "Winter", "Casual"),
    "sombrero": ("Accessories", "Sun Hat", "Summer", "Travel"),
    "cowboy_hat": ("Accessories", "Wide-Brim Hat", "Autumn", "Travel, Casual"),
    "bonnet": ("Accessories", "Bucket Hat", "Summer", "Casual, Streetwear"),
    "crash_helmet": ("Accessories", "Structured Cap", "All-Season", "Sporty, Streetwear"),
    "shower_cap": ("Accessories", "Beanie", "Winter", "Casual, Streetwear"),
    "buckle": ("Accessories", "Leather Belt", "All-Season", "Formal, Casual"),
    "digital_watch": ("Accessories", "Minimal Watch", "All-Season", "College, Sporty"),
    "analog_clock": ("Accessories", "Classic Watch", "All-Season", "Formal, Date"),
    "necklace": ("Accessories", "Statement Necklace", "All-Season", "Party, Date"),
}


class WardrobeVisionPipeline:
    """Real TensorFlow MobileNetV2 + OpenCV + Scikit-Learn vision pipeline."""

    def __init__(self) -> None:
        self._model = None
        self._preprocess_input = None
        self._decode_predictions = None
        self._lab_palette = self._build_lab_palette()

    @staticmethod
    def _build_lab_palette() -> Dict[str, np.ndarray]:
        lab_map: Dict[str, np.ndarray] = {}
        for name, rgb in FASHION_COLOURS.items():
            pixel = np.uint8([[list(rgb)]])
            lab = cv2.cvtColor(pixel, cv2.COLOR_RGB2LAB)[0][0].astype(np.float32)
            lab_map[name] = lab
        return lab_map

    def _ensure_model(self) -> bool:
        if self._model is not None:
            return True
        try:
            import tensorflow as tf
            from tensorflow.keras.applications import MobileNetV2
            from tensorflow.keras.applications.mobilenet_v2 import (
                decode_predictions,
                preprocess_input,
            )

            base_model = MobileNetV2(weights="imagenet", include_top=True)
            # Dual output: penultimate 1280-d embedding + 1000-class ImageNet probabilities
            self._model = tf.keras.Model(
                inputs=base_model.input,
                outputs=[base_model.layers[-2].output, base_model.output],
            )
            self._preprocess_input = preprocess_input
            self._decode_predictions = decode_predictions
            logger.info("Loaded TensorFlow MobileNetV2 pretrained ImageNet model.")
            return True
        except Exception as exc:
            logger.warning("Could not load MobileNetV2 weights (%s); using CV fallback.", exc)
            self._model = None
            return False

    def warmup(self) -> bool:
        return self._ensure_model()

    def _rgb_to_fashion_colour(self, rgb: Tuple[int, int, int]) -> str:
        pixel = np.uint8([[list(rgb)]])
        lab = cv2.cvtColor(pixel, cv2.COLOR_RGB2LAB)[0][0].astype(np.float32)
        best_name = "Charcoal"
        best_dist = float("inf")
        for name, ref_lab in self._lab_palette.items():
            # Slightly weight lightness (L) lower than chroma (a, b) for fabric shading
            diff = lab - ref_lab
            dist = float(np.sqrt(0.65 * (diff[0] ** 2) + diff[1] ** 2 + diff[2] ** 2))
            if dist < best_dist:
                best_dist = dist
                best_name = name
        return best_name

    @staticmethod
    def _rgb_to_hex(rgb: Tuple[int, int, int]) -> str:
        return "#{:02X}{:02X}{:02X}".format(
            int(np.clip(rgb[0], 0, 255)),
            int(np.clip(rgb[1], 0, 255)),
            int(np.clip(rgb[2], 0, 255)),
        )

    def _extract_foreground_mask(self, img_bgra_or_bgr: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Return (rgb_image, boolean_foreground_mask) separating garment from studio/plain backdrop."""
        if img_bgra_or_bgr.ndim == 3 and img_bgra_or_bgr.shape[2] == 4:
            rgb = cv2.cvtColor(img_bgra_or_bgr, cv2.COLOR_BGRA2RGB)
            alpha = img_bgra_or_bgr[:, :, 3]
            if np.any(alpha < 240) and np.sum(alpha > 30) > 100:
                return rgb, alpha > 30
        else:
            rgb = cv2.cvtColor(img_bgra_or_bgr, cv2.COLOR_BGR2RGB)

        h, w = rgb.shape[:2]
        pad = max(4, min(h, w) // 18)
        border_pixels = np.concatenate(
            [
                rgb[:pad, :, :].reshape(-1, 3),
                rgb[-pad:, :, :].reshape(-1, 3),
                rgb[:, :pad, :].reshape(-1, 3),
                rgb[:, -pad:, :].reshape(-1, 3),
            ],
            axis=0,
        )
        bg_rgb = np.median(border_pixels, axis=0)
        bg_std = float(np.mean(np.std(border_pixels, axis=0)))

        # If border is reasonably uniform, segment foreground using colour distance in LAB
        if bg_std < 38.0:
            lab_img = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
            bg_lab = cv2.cvtColor(np.uint8([[bg_rgb]]), cv2.COLOR_RGB2LAB)[0][0].astype(np.float32)
            dist = np.linalg.norm(lab_img - bg_lab, axis=2)
            mask = (dist > 16.0).astype(np.uint8)
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
            mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
            mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
            if np.sum(mask) > 0.04 * h * w and np.sum(mask) < 0.94 * h * w:
                return rgb, mask.astype(bool)

        # Fallback: focus on central region where garment sits
        center_mask = np.zeros((h, w), dtype=bool)
        y1, y2 = int(h * 0.14), int(h * 0.86)
        x1, x2 = int(w * 0.14), int(w * 0.86)
        center_mask[y1:y2, x1:x2] = True
        return rgb, center_mask

    def extract_dominant_colours(
        self, rgb: np.ndarray, mask: np.ndarray
    ) -> Dict[str, Any]:
        """Use Scikit-Learn KMeans on foreground pixels to detect dominant colours."""
        pixels = rgb[mask]
        if len(pixels) < 50:
            pixels = rgb.reshape(-1, 3)

        if len(pixels) > 6000:
            rng = np.random.default_rng(42)
            idx = rng.choice(len(pixels), size=6000, replace=False)
            pixels = pixels[idx]

        n_clusters = min(3, max(1, len(np.unique(pixels, axis=0))))
        kmeans = KMeans(n_clusters=n_clusters, n_init=5, random_state=42)
        labels = kmeans.fit_predict(pixels.astype(np.float32))
        counts = np.bincount(labels)
        order = np.argsort(-counts)

        palette = []
        total = float(np.sum(counts))
        for idx in order:
            centroid = tuple(int(round(c)) for c in kmeans.cluster_centers_[idx])
            hex_code = self._rgb_to_hex(centroid)
            cname = self._rgb_to_fashion_colour(centroid)
            palette.append(
                {
                    "name": cname,
                    "hex": hex_code,
                    "ratio": round(float(counts[idx]) / total, 3),
                }
            )

        primary = palette[0]
        secondary = next(
            (c["name"] for c in palette[1:] if c["name"] != primary["name"] and c["ratio"] >= 0.15),
            None,
        )
        return {
            "primary_colour": primary["name"],
            "primary_hex": primary["hex"],
            "secondary_colour": secondary,
            "palette": palette,
        }

    def _crop_foreground(self, rgb: np.ndarray, mask: np.ndarray) -> np.ndarray:
        ys, xs = np.where(mask)
        if len(ys) == 0 or len(xs) == 0:
            return rgb
        h, w = rgb.shape[:2]
        y1, y2 = max(0, int(ys.min()) - int(h * 0.05)), min(h, int(ys.max()) + int(h * 0.05))
        x1, x2 = max(0, int(xs.min()) - int(w * 0.05)), min(w, int(xs.max()) + int(w * 0.05))
        if (y2 - y1) < 20 or (x2 - x1) < 20:
            return rgb
        return rgb[y1:y2, x1:x2]

    def _geometry_heuristic_category(self, mask: np.ndarray) -> Tuple[str, str, str, str]:
        ys, xs = np.where(mask)
        if len(ys) == 0:
            return ("Tops", "Casual Top", "All-Season", "Casual")
        height = float(ys.max() - ys.min() + 1)
        width = float(xs.max() - xs.min() + 1)
        aspect = height / max(width, 1.0)
        if aspect < 0.72:
            return ("Shoes", "Sneakers", "All-Season", "Casual, College")
        if aspect > 1.75:
            return ("Dresses", "Midi Dress", "Spring", "Date, Party")
        if aspect > 1.32:
            return ("Bottoms", "Trousers", "All-Season", "Casual, College")
        return ("Tops", "Classic Top", "All-Season", "Casual, College")

    def _map_imagenet_predictions(
        self, decoded: List[Tuple[str, str, float]], mask: np.ndarray
    ) -> Tuple[str, str, str, str, List[Dict[str, Any]]]:
        category_scores: Dict[str, float] = {
            "Tops": 0.0,
            "Bottoms": 0.0,
            "Dresses": 0.0,
            "Shoes": 0.0,
            "Accessories": 0.0,
            "Outerwear": 0.0,
        }
        best_match: Optional[Tuple[str, str, str, str, float]] = None
        top_labels: List[Dict[str, Any]] = []

        for _, label, prob in decoded:
            clean_label = label.replace("_", " ").title()
            top_labels.append({"label": clean_label, "confidence": round(float(prob), 4)})

            key = label.lower()
            mapped = IMAGENET_GARMENT_MAP.get(key)
            if not mapped:
                for map_key, map_val in IMAGENET_GARMENT_MAP.items():
                    if map_key in key or key in map_key:
                        mapped = map_val
                        break
            if mapped:
                cat, gtype, season, occ = mapped
                category_scores[cat] += float(prob)
                if best_match is None or float(prob) > best_match[4]:
                    best_match = (cat, gtype, season, occ, float(prob))

        best_cat = max(category_scores, key=category_scores.get)
        if best_match and category_scores[best_cat] >= 0.03:
            cat, gtype, season, occ, _ = best_match
            return cat, gtype, season, occ, top_labels[:5]

        cat, gtype, season, occ = self._geometry_heuristic_category(mask)
        return cat, gtype, season, occ, top_labels[:5]

    @staticmethod
    def _fallback_embedding(rgb_crop: np.ndarray) -> List[float]:
        """Compute deterministic compact visual descriptor when TF weights cannot download."""
        resized = cv2.resize(rgb_crop, (64, 64))
        hsv = cv2.cvtColor(resized, cv2.COLOR_RGB2HSV)
        hist_h = cv2.calcHist([hsv], [0], None, [16], [0, 180]).flatten()
        hist_s = cv2.calcHist([hsv], [1], None, [8], [0, 256]).flatten()
        hist_v = cv2.calcHist([hsv], [2], None, [8], [0, 256]).flatten()
        gray = cv2.cvtColor(resized, cv2.COLOR_RGB2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        edge_hist = np.array(
            [np.mean(edges[i : i + 16, j : j + 16]) / 255.0 for i in range(0, 64, 16) for j in range(0, 64, 16)],
            dtype=np.float32,
        )
        vec = np.concatenate([hist_h, hist_s, hist_v, edge_hist]).astype(np.float32)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return [round(float(x), 5) for x in vec]

    def analyze_image(self, image_path: Path) -> Dict[str, Any]:
        """Run full CV + ML pipeline on an uploaded garment image."""
        raw = cv2.imdecode(np.fromfile(str(image_path), dtype=np.uint8), cv2.IMREAD_UNCHANGED)
        if raw is None:
            raise ValueError("Unable to decode uploaded image file.")

        rgb, mask = self._extract_foreground_mask(raw)
        colour_info = self.extract_dominant_colours(rgb, mask)
        cropped = self._crop_foreground(rgb, mask)

        model_ready = self._ensure_model()
        embedding_vec: List[float]
        ai_labels: List[Dict[str, Any]]
        pipeline_engine = "TensorFlow MobileNetV2 + OpenCV + KMeans"

        if model_ready and self._model is not None:
            resized = cv2.resize(cropped, (224, 224), interpolation=cv2.INTER_AREA)
            batch = np.expand_dims(resized.astype(np.float32), axis=0)
            batch = self._preprocess_input(batch)
            features, preds = self._model.predict(batch, verbose=0)

            feat = features[0].astype(np.float32)
            norm = float(np.linalg.norm(feat))
            if norm > 0:
                feat = feat / norm
            embedding_vec = [round(float(x), 4) for x in feat]

            try:
                decoded = self._decode_predictions(preds, top=15)[0]
                category, clothing_type, season, occasion, ai_labels = (
                    self._map_imagenet_predictions(decoded, mask)
                )
            except Exception as exc:
                logger.warning("ImageNet label decode fallback (%s); using geometry heuristic.", exc)
                category, clothing_type, season, occasion = self._geometry_heuristic_category(mask)
                ai_labels = [{"label": clothing_type, "confidence": 0.78}]
        else:
            pipeline_engine = "OpenCV Foreground Segmentation + KMeans"
            category, clothing_type, season, occasion = self._geometry_heuristic_category(mask)
            embedding_vec = self._fallback_embedding(cropped)
            ai_labels = [{"label": clothing_type, "confidence": 0.78}]

        primary_colour = colour_info["primary_colour"]
        suggested_name = f"{primary_colour} {clothing_type}"
        suggested_labels = [clothing_type] + [
            item["label"] for item in ai_labels[:3] if item["label"].lower() != clothing_type.lower()
        ]

        return {
            "category": category,
            "clothing_type": clothing_type,
            "clothing_name": suggested_name,
            "colour": primary_colour,
            "colour_hex": colour_info["primary_hex"],
            "secondary_colour": colour_info["secondary_colour"],
            "colour_palette": colour_info["palette"],
            "season": season,
            "occasion": occasion,
            "ai_labels": ai_labels,
            "suggested_labels": suggested_labels[:4],
            "embedding": json.dumps(embedding_vec),
            "engine": pipeline_engine,
        }


vision_pipeline = WardrobeVisionPipeline()
