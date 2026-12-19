import itertools
import json
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from app.models.tables import Clothing

NEUTRAL_COLOURS = {"Black", "Charcoal", "Grey", "White", "Ivory", "Beige", "Camel", "Navy", "Denim", "Brown"}

# Rough hue groups (0..11 on colour wheel, -1 for achromatic neutrals)
COLOUR_WHEEL: Dict[str, int] = {
    "Black": -1,
    "Charcoal": -1,
    "Grey": -1,
    "White": -1,
    "Ivory": -1,
    "Beige": 1,
    "Camel": 1,
    "Brown": 1,
    "Red": 0,
    "Burgundy": 0,
    "Orange": 1,
    "Yellow": 2,
    "Olive": 3,
    "Green": 4,
    "Light Blue": 6,
    "Denim": 7,
    "Blue": 7,
    "Navy": 7,
    "Lavender": 9,
    "Purple": 9,
    "Pink": 11,
}

STYLE_KEYWORDS: Dict[str, List[str]] = {
    "Minimal": ["shirt", "trousers", "blazer", "coat", "loafers", "minimal", "tote", "knit", "midi", "classic"],
    "Streetwear": ["oversized", "hoodie", "sweatshirt", "sneakers", "denim", "jeans", "cargo", "cap", "jacket", "beanie"],
    "Casual": ["t-shirt", "jeans", "sneakers", "cardigan", "shorts", "sandals", "polo", "backpack", "skirt"],
    "Elegant": ["blazer", "dress", "gown", "trench", "loafers", "heels", "boots", "silk", "tailored", "watch", "clutch"],
    "Sporty": ["sneakers", "running", "t-shirt", "sweatshirt", "shorts", "cap", "backpack", "hoodie", "fitted"],
}

OCCASION_RULES: Dict[str, Dict[str, Any]] = {
    "College": {
        "preferred_types": ["t-shirt", "sweatshirt", "oversized", "jeans", "denim", "sneakers", "loafers", "cardigan", "backpack", "tote", "jacket"],
        "avoid_types": ["gown", "evening dress", "bow tie"],
    },
    "Party": {
        "preferred_types": ["dress", "gown", "blazer", "boots", "mini skirt", "midi skirt", "heels", "jacket", "statement", "clutch", "velvet"],
        "avoid_types": ["running", "backpack", "shorts"],
    },
    "Casual": {
        "preferred_types": ["t-shirt", "jeans", "sneakers", "sandals", "cardigan", "sweatshirt", "skirt", "tote", "hoodie"],
        "avoid_types": ["gown", "bow tie", "silk tie"],
    },
    "Formal": {
        "preferred_types": ["blazer", "suit", "button-down", "trousers", "trench", "coat", "loafers", "dress", "watch", "tie", "blouse"],
        "avoid_types": ["shorts", "sandals", "hoodie", "crop top", "beanie"],
    },
    "Date": {
        "preferred_types": ["dress", "blazer", "boots", "loafers", "skirt", "button-down", "trench", "cardigan", "crossbody", "knit"],
        "avoid_types": ["backpack", "running"],
    },
    "Travel": {
        "preferred_types": ["sneakers", "trench", "jacket", "jeans", "t-shirt", "sweatshirt", "backpack", "sunglasses", "cap", "cardigan"],
        "avoid_types": ["gown", "heels"],
    },
}


def _parse_embedding(item: Clothing) -> Optional[np.ndarray]:
    if not item.embedding:
        return None
    try:
        vec = np.array(json.loads(item.embedding), dtype=np.float32)
        if vec.ndim == 1 and vec.size > 0:
            return vec
    except Exception:
        return None
    return None


def _pair_colour_score(c1: str, c2: str) -> Tuple[float, str]:
    if c1 == c2:
        if c1 in NEUTRAL_COLOURS:
            return 88.0, "monochromatic neutral"
        return 82.0, "tonal monochrome"
    if c1 in NEUTRAL_COLOURS and c2 in NEUTRAL_COLOURS:
        # Classic contrast like Black + White, Navy + Beige, Charcoal + Ivory
        if {c1, c2} in [{"Black", "White"}, {"Charcoal", "White"}, {"Navy", "White"}, {"Navy", "Beige"}, {"Black", "Beige"}]:
            return 97.0, "classic high-contrast neutral pairing"
        return 90.0, "refined neutral harmony"
    if c1 in NEUTRAL_COLOURS or c2 in NEUTRAL_COLOURS:
        return 93.0, "balanced accent anchored by a neutral"

    h1 = COLOUR_WHEEL.get(c1, -1)
    h2 = COLOUR_WHEEL.get(c2, -1)
    if h1 == -1 or h2 == -1:
        return 88.0, "clean neutral contrast"

    diff = abs(h1 - h2)
    diff = min(diff, 12 - diff)
    if diff <= 1:
        return 89.0, "analogous colour flow"
    if diff in (5, 6):
        return 84.0, "bold complementary contrast"
    if diff in (3, 4):
        return 80.0, "triadic editorial contrast"
    return 66.0, "eclectic pairing"


def _colour_harmony_score(items: List[Clothing], preferred_colour: Optional[str]) -> Tuple[float, str]:
    colours = [item.colour for item in items]
    if len(colours) < 2:
        base = 80.0
        note = "single-piece statement"
    else:
        scores = []
        notes = []
        for a, b in itertools.combinations(colours, 2):
            s, n = _pair_colour_score(a, b)
            scores.append(s)
            notes.append(n)
        base = float(np.mean(scores))
        # Penalty if too many distinct non-neutral bright colours
        non_neutrals = {c for c in colours if c not in NEUTRAL_COLOURS}
        if len(non_neutrals) >= 3:
            base -= 14.0
        note = notes[0]

    if preferred_colour:
        pref_lower = preferred_colour.strip().lower()
        if any(
            (item.colour or "").lower() == pref_lower
            or (item.secondary_colour or "").lower() == pref_lower
            for item in items
        ):
            base = min(100.0, base + 10.0)
    return max(40.0, min(100.0, base)), note


def _occasion_score(items: List[Clothing], occasion: str) -> float:
    rules = OCCASION_RULES.get(occasion, OCCASION_RULES["Casual"])
    scores = []
    occ_lower = occasion.lower()
    for item in items:
        item_score = 72.0
        tags = (item.occasion or "").lower()
        text = f"{item.clothing_name} {item.clothing_type}".lower()

        if occ_lower in tags:
            item_score += 22.0
        elif "casual" in tags and occasion in ("College", "Travel"):
            item_score += 10.0

        if any(kw in text for kw in rules["preferred_types"]):
            item_score += 8.0
        if any(kw in text for kw in rules["avoid_types"]):
            item_score -= 22.0

        scores.append(max(35.0, min(100.0, item_score)))
    return float(np.mean(scores))


def _weather_score(items: List[Clothing], weather: str, temp_c: Optional[float] = None) -> Tuple[float, str]:
    weather_norm = weather.strip().title()
    has_outerwear = any(i.category == "Outerwear" for i in items)
    text_all = " ".join(f"{i.clothing_name} {i.clothing_type} {i.season}".lower() for i in items)

    score = 78.0
    advice = "Comfortable silhouette for today's forecast."

    if weather_norm == "Cold" or (temp_c is not None and temp_c <= 13):
        if has_outerwear:
            score += 18.0
            advice = "Includes a protective outer layer suited for cold temperatures."
        else:
            score -= 16.0
            advice = "Consider adding a coat or knit cardigan for extra warmth."
        for item in items:
            if item.season in ("Winter", "Autumn", "All-Season"):
                score += 3.0
            elif item.season == "Summer":
                score -= 8.0
        if any(w in text_all for w in ["sandal", "shorts", "mini skirt", "crop"]):
            score -= 15.0

    elif weather_norm == "Rainy":
        if has_outerwear:
            score += 15.0
            advice = "Layered with outerwear and closed footwear for wet conditions."
        else:
            score -= 10.0
            advice = "Pair with a water-resistant jacket if rain picks up."
        if any(w in text_all for w in ["sandal", "gown", "maxi"]):
            score -= 18.0
        if any(w in text_all for w in ["boot", "sneaker", "loafer", "trench", "jacket"]):
            score += 6.0

    elif weather_norm == "Sunny" or (temp_c is not None and temp_c >= 25):
        if has_outerwear and (temp_c is None or temp_c >= 24):
            score -= 14.0
            advice = "Lightweight layers recommended; skip heavy outerwear in warm sun."
        else:
            score += 16.0
            advice = "Breathable, sun-ready combination without heavy layering."
        for item in items:
            if item.season in ("Summer", "Spring", "All-Season"):
                score += 3.0
            elif item.season == "Winter":
                score -= 12.0

    else:  # Cloudy / Mild
        score += 12.0
        if has_outerwear:
            score += 5.0
            advice = "Balanced transitional layering for mild, overcast skies."
        else:
            advice = "Versatile everyday layering suited for mild weather."

    return max(35.0, min(100.0, score)), advice


def _style_and_embedding_score(items: List[Clothing], style: str) -> float:
    keywords = STYLE_KEYWORDS.get(style, STYLE_KEYWORDS["Minimal"])
    text_hits = 0
    for item in items:
        blob = f"{item.clothing_name} {item.clothing_type} {item.occasion}".lower()
        if any(kw in blob for kw in keywords):
            text_hits += 1
    style_score = 72.0 + (text_hits / max(len(items), 1)) * 24.0

    # Embedding similarity using sklearn cosine_similarity
    vecs = [v for v in (_parse_embedding(i) for i in items) if v is not None]
    if len(vecs) >= 2:
        # Handle possible differing lengths gracefully
        dim = vecs[0].shape[0]
        aligned = [v for v in vecs if v.shape[0] == dim]
        if len(aligned) >= 2:
            mat = np.vstack(aligned)
            sim_matrix = cosine_similarity(mat)
            upper = sim_matrix[np.triu_indices_from(sim_matrix, k=1)]
            avg_sim = float(np.mean(upper))
            # Moderate visual coherence (0.25..0.75) scores highest
            emb_score = 72.0 + min(28.0, max(0.0, avg_sim * 45.0))
            return float(0.6 * style_score + 0.4 * emb_score)

    return float(min(100.0, style_score))


def _build_explanation(
    items: List[Clothing],
    occasion: str,
    weather: str,
    style: str,
    harmony_note: str,
    weather_advice: str,
) -> str:
    names = [f"{item.colour.lower()} {item.clothing_type.lower()}" if item.colour.lower() not in item.clothing_name.lower() else item.clothing_name.lower() for item in items]
    if len(names) == 1:
        lead = f"Your {names[0]}"
    elif len(names) == 2:
        lead = f"Your {names[0]} pairs cleanly with {names[1]}"
    else:
        lead = f"Your {names[0]} pairs well with {', '.join(names[1:-1])} and {names[-1]}"

    return (
        f"{lead}. Featuring a {harmony_note}, this {style.lower()} combination is well-suited for a "
        f"{occasion.lower()} outing in {weather.lower()} weather. {weather_advice}"
    )


def _outfit_title(items: List[Clothing], style: str, occasion: str) -> str:
    colours = []
    for i in items:
        if i.colour not in colours:
            colours.append(i.colour)
    palette_lead = " & ".join(colours[:2]) if colours else "Signature"
    return f"{palette_lead} {style} {occasion} Look"


def score_outfit_items(
    items: List[Clothing],
    occasion: str = "Casual",
    weather: str = "Sunny",
    style: str = "Minimal",
    preferred_colour: Optional[str] = None,
    temp_c: Optional[float] = None,
) -> Dict[str, Any]:
    """Compute unified multi-factor compatibility score and explanation for an item set."""
    colour_s, harmony_note = _colour_harmony_score(items, preferred_colour)
    occ_s = _occasion_score(items, occasion)
    wea_s, weather_advice = _weather_score(items, weather, temp_c=temp_c)
    style_s = _style_and_embedding_score(items, style)

    avg_wear = float(np.mean([i.wear_count or 0 for i in items])) if items else 0.0
    freshness = max(0.0, 5.0 - min(avg_wear, 5.0))

    total_score = round(
        0.30 * colour_s + 0.25 * occ_s + 0.25 * wea_s + 0.20 * style_s + freshness * 0.4,
        1,
    )
    total_score = min(99.4, total_score)

    palette = []
    seen_c = set()
    for it in items:
        if it.colour not in seen_c:
            seen_c.add(it.colour)
            palette.append({"name": it.colour, "hex": it.colour_hex})

    return {
        "outfit_name": _outfit_title(items, style, occasion),
        "occasion": occasion,
        "weather": weather,
        "style": style,
        "score": total_score,
        "breakdown": {
            "colour_harmony": round(colour_s, 1),
            "occasion_fit": round(occ_s, 1),
            "weather_suitability": round(wea_s, 1),
            "style_coherence": round(style_s, 1),
        },
        "harmony_note": harmony_note,
        "weather_advice": weather_advice,
        "explanation": _build_explanation(
            items, occasion, weather, style, harmony_note, weather_advice
        ),
        "colour_palette": palette,
        "items": items,
    }


def generate_outfit_recommendations(
    wardrobe: List[Clothing],
    occasion: str = "Casual",
    weather: str = "Sunny",
    style: str = "Minimal",
    preferred_colour: Optional[str] = None,
    temp_c: Optional[float] = None,
    limit: int = 6,
    description: Optional[str] = None,
    exclude_signatures: Optional[set] = None,
) -> Dict[str, Any]:
    """Generate and rank personalized outfit combinations from the user's wardrobe."""
    by_cat: Dict[str, List[Clothing]] = {
        "Tops": [],
        "Bottoms": [],
        "Dresses": [],
        "Shoes": [],
        "Outerwear": [],
        "Accessories": [],
    }
    for item in wardrobe:
        if item.category in by_cat:
            by_cat[item.category].append(item)

    tops = by_cat["Tops"]
    bottoms = by_cat["Bottoms"]
    dresses = by_cat["Dresses"]
    shoes = by_cat["Shoes"]
    outerwear = by_cat["Outerwear"]
    accessories = by_cat["Accessories"]

    candidates: List[List[Clothing]] = []

    # 1. Standard Top + Bottom (+ Shoes) (+ optional Outerwear / Accessory)
    shoe_pool = shoes if shoes else [None]
    if tops and bottoms:
        for t, b, s in itertools.product(tops[:8], bottoms[:8], shoe_pool[:5]):
            core = [x for x in (t, b, s) if x is not None]
            candidates.append(core)
            if outerwear:
                for ow in outerwear[:4]:
                    candidates.append(core + [ow])
            if accessories:
                candidates.append(core + [accessories[0]])

    # 2. One-piece Dress (+ Shoes) (+ optional Outerwear / Accessory)
    if dresses:
        for d, s in itertools.product(dresses[:6], shoe_pool[:5]):
            core = [x for x in (d, s) if x is not None]
            candidates.append(core)
            if outerwear:
                for ow in outerwear[:3]:
                    candidates.append(core + [ow])
            if accessories:
                candidates.append(core + [accessories[0]])

    # Fallback if user only has partial categories (e.g. Tops + Outerwear without Bottoms yet)
    if not candidates and len(wardrobe) >= 2:
        for pair in itertools.combinations(wardrobe[:8], min(3, len(wardrobe))):
            cats = [p.category for p in pair]
            if len(cats) == len(set(cats)):
                candidates.append(list(pair))

    if not candidates:
        missing = []
        if not dresses and not (tops and bottoms):
            if not tops:
                missing.append("Tops")
            if not bottoms:
                missing.append("Bottoms")
        if not shoes:
            missing.append("Shoes")
        return {
            "recommendations": [],
            "message": (
                "Add a few more wardrobe pieces (such as "
                + ", ".join(missing or ["Tops", "Bottoms", "Shoes"])
                + ") so STYLEMATE AI can assemble complete outfits."
            ),
            "total_candidates_evaluated": 0,
        }

    scored: List[Dict[str, Any]] = []
    seen_signatures = set()
    desc_tokens = [
        tok.strip().lower()
        for tok in (description or "").replace(",", " ").split()
        if len(tok.strip()) >= 3
    ]

    for items in candidates:
        sig = tuple(sorted(i.id for i in items))
        if sig in seen_signatures:
            continue
        if exclude_signatures and sig in exclude_signatures:
            continue
        seen_signatures.add(sig)

        rec = score_outfit_items(
            items,
            occasion=occasion,
            weather=weather,
            style=style,
            preferred_colour=preferred_colour,
            temp_c=temp_c,
        )
        if desc_tokens:
            blob = " ".join(
                f"{i.clothing_name} {i.clothing_type} {i.colour} {i.occasion} {i.season}".lower()
                for i in items
            )
            hits = sum(1 for tok in desc_tokens if tok in blob)
            if hits > 0:
                rec["score"] = round(min(99.6, rec["score"] + min(6.0, hits * 2.2)), 1)
        scored.append(rec)

    scored.sort(key=lambda x: x["score"], reverse=True)

    # Diversity selection: encourage varied core garments across top recommendations
    selected: List[Dict[str, Any]] = []
    core_usage: Dict[int, int] = {}
    for cand in scored:
        core_ids = [i.id for i in cand["items"] if i.category in ("Tops", "Bottoms", "Dresses")]
        if any(core_usage.get(cid, 0) >= 2 for cid in core_ids) and len(scored) > limit:
            continue
        selected.append(cand)
        for cid in core_ids:
            core_usage[cid] = core_usage.get(cid, 0) + 1
        if len(selected) >= limit:
            break

    # Fill up to limit if diversity filter was too strict
    if len(selected) < min(limit, len(scored)):
        selected_sigs = {tuple(sorted(i.id for i in s["items"])) for s in selected}
        for cand in scored:
            sig = tuple(sorted(i.id for i in cand["items"]))
            if sig not in selected_sigs:
                selected.append(cand)
                selected_sigs.add(sig)
            if len(selected) >= limit:
                break

    return {
        "recommendations": selected,
        "message": f"Evaluated {len(scored)} outfit combinations from your wardrobe.",
        "total_candidates_evaluated": len(scored),
    }


def find_best_swap_candidates(
    current_items: List[Clothing],
    replace_clothing_id: int,
    wardrobe: List[Clothing],
    occasion: str = "Casual",
    weather: str = "Sunny",
    style: str = "Minimal",
) -> List[Dict[str, Any]]:
    """Find ranked alternative outfits by swapping one garment with same-category pieces."""
    target = next((i for i in current_items if i.id == replace_clothing_id), None)
    if not target:
        return []

    kept = [i for i in current_items if i.id != replace_clothing_id]
    kept_ids = {i.id for i in kept}
    alternatives = [
        w
        for w in wardrobe
        if w.category == target.category and w.id != replace_clothing_id and w.id not in kept_ids
    ]

    results = []
    for alt in alternatives:
        new_items = kept + [alt]
        scored = score_outfit_items(new_items, occasion=occasion, weather=weather, style=style)
        scored["swapped_in"] = alt
        scored["swapped_out"] = target
        results.append(scored)

    results.sort(key=lambda r: r["score"], reverse=True)
    return results


def generate_capsule_wardrobe(
    wardrobe: List[Clothing],
    days: int = 3,
    occasions: Optional[List[str]] = None,
    weather: str = "Sunny",
    style: str = "Minimal",
    temp_c: Optional[float] = None,
) -> Dict[str, Any]:
    """Select a minimal travel capsule (<=8 pieces) maximizing mix-and-match outfits."""
    occ_list = occasions or ["Travel", "Casual"]
    pool_outfits: List[Dict[str, Any]] = []
    for occ in occ_list:
        res = generate_outfit_recommendations(
            wardrobe=wardrobe,
            occasion=occ,
            weather=weather,
            style=style,
            temp_c=temp_c,
            limit=8,
        )
        pool_outfits.extend(res["recommendations"])

    if not pool_outfits:
        return {
            "capsule_items": [],
            "outfits": [],
            "message": "Add at least Tops, Bottoms, and Shoes to build a travel capsule.",
        }

    # Greedily pick high-scoring outfits that reuse an overlapping compact set of items
    max_pieces = min(max(5, days + 3), 9)
    chosen_outfits: List[Dict[str, Any]] = []
    capsule_map: Dict[int, Clothing] = {}
    seen_sigs = set()

    pool_outfits.sort(key=lambda o: o["score"], reverse=True)

    for cand in pool_outfits:
        sig = tuple(sorted(i.id for i in cand["items"]))
        if sig in seen_sigs:
            continue
        new_ids = [i.id for i in cand["items"] if i.id not in capsule_map]
        if len(capsule_map) + len(new_ids) <= max_pieces:
            for item in cand["items"]:
                capsule_map[item.id] = item
            chosen_outfits.append(cand)
            seen_sigs.add(sig)
        if len(chosen_outfits) >= days:
            break

    # If still fewer outfits than days, allow outfits fully formed from chosen capsule_map
    if len(chosen_outfits) < days and capsule_map:
        capsule_items_list = list(capsule_map.values())
        extra = generate_outfit_recommendations(
            wardrobe=capsule_items_list,
            occasion=occ_list[0],
            weather=weather,
            style=style,
            temp_c=temp_c,
            limit=days,
        )["recommendations"]
        for cand in extra:
            sig = tuple(sorted(i.id for i in cand["items"]))
            if sig not in seen_sigs:
                chosen_outfits.append(cand)
                seen_sigs.add(sig)
            if len(chosen_outfits) >= days:
                break

    capsule_items = sorted(capsule_map.values(), key=lambda c: c.category)
    return {
        "capsule_items": capsule_items,
        "outfits": chosen_outfits[:days],
        "message": (
            f"Packed {len(capsule_items)} versatile pieces creating {len(chosen_outfits[:days])} "
            f"mix-and-match looks for {days} days."
        ),
    }
