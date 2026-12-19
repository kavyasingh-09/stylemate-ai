# STYLEMATE AI — Intelligent Digital Wardrobe & AI Outfit Recommendation Platform

[![STYLEMATE AI CI](https://github.com/kavyasingh-09/stylemate-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/kavyasingh-09/stylemate-ai/actions/workflows/ci.yml)

**STYLEMATE AI** is a full-stack, AI-powered digital wardrobe and personal styling web application tailored for India. Users can digitize their closet with automatic studio background removal, garment recognition, and dominant colour extraction; generate weather- and occasion-aware outfits; customize looks by locking & swapping single items; pack compact trip capsules; schedule looks on a 7-day India weather planner; and analyze wardrobe gaps.

---

## Architecture Overview

```mermaid
flowchart LR
    UI["React + Vite + Tailwind + Framer Motion + Recharts"] --> API["FastAPI REST API"]
    API --> Auth["JWT + PBKDF2 Auth & Demo Guest"]
    API --> Vision["OpenCV GrabCut + MobileNetV2 + KMeans"]
    API --> Rec["Multi-Factor Stylist, Capsule & Swap Engine"]
    API --> Weather["OpenWeatherMap / Open-Meteo 7-Day Weather"]
    API --> DB[("SQLite + SQLAlchemy ORM")]
```

---

## Key Features

- **Editorial Fashion-Tech Interface**: Warm off-white (`#F8F7F4`), deep charcoal (`#242424`), soft lavender (`#B9A7E8`), and muted beige palette with an interactive *Before → After* AI Studio hero showcase, Framer Motion transitions, skeleton loaders, and toast notifications.
- **One-Click Live Demo & Auth**: Sign up, login, logout, profile preferences, PBKDF2-SHA256 hashing, JWT auth, plus **Try Live Demo (1-Click Guest)** with a pre-seeded AI wardrobe, outfits, favourites, and planner entries.
- **My Digital Wardrobe & Studio Cutouts**:
  - OpenCV GrabCut + Gaussian alpha feathering removes messy room backgrounds into uniform `#F1EFEA` studio cutouts (toggleable between *Studio Cutout* and *Original Photo* before saving).
  - Real-time search, category filters (`Tops`, `Bottoms`, `Dresses`, `Shoes`, `Accessories`, `Outerwear`), colour filters, edit & delete actions, cosine-similarity visual matches, and total piece counts.
- **Real AI Clothing Recognition Pipeline**:
  - **TensorFlow MobileNetV2 (ImageNet)** predicts garment categories, labels, and extracts 1280-dim L2-normalized image embeddings.
  - **Scikit-Learn K-Means (`k=3`) + CIELAB** detects dominant garment colours matched to a 21-shade fashion palette.
- **AI Outfit Stylist, Flat-Lay Canvas & Item Swapper**:
  - **Daily Outfit Generator** ranked across Colour Harmony, Occasion Fit, Weather Suitability, and MobileNetV2 embedding cosine similarity.
  - **Magazine-Style Flat-Lay Canvas** with **Lock Piece** and **1-Click Swap Piece** controls to replace any item in its category and dynamically re-score the outfit.
  - **Trip / Capsule Packing Mode** selects a compact 6–9 piece capsule maximizing mix-and-match looks for 2–7 day trips.
- **7-Day Weather-Synced Outfit Planner**:
  - Live 7-day daily forecast (`Open-Meteo` / `OpenWeatherMap`) synced to a weekly calendar where users can assign, inspect, and clear daily outfits.
- **Wardrobe Analytics & Gap Insights**:
  - Interactive Recharts charts for Category Distribution, Favourite Colours, Most Frequently Used Pieces, Popular Outfit Combinations, and **Wardrobe Gap Insights** highlighting high-impact closet additions.

---

## Project Structure

```text
stylemate-ai/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── recommender.py      # Outfit scoring, capsule packing & single-item swap engine
│   │   │   └── vision.py           # MobileNetV2 + OpenCV GrabCut cutouts + K-Means colours
│   │   ├── models/
│   │   │   └── tables.py           # User, Clothing, Outfit, OutfitItem, Favourite, PlannedOutfit
│   │   ├── routes/
│   │   │   ├── analytics.py        # Charts & Wardrobe Gap Insights
│   │   │   ├── auth.py             # Register, Login, Profile & 1-Click Demo Guest
│   │   │   ├── outfits.py          # Generate, Capsule, Swap, Details, Favourites, Wear
│   │   │   ├── planner.py          # 7-Day Weekly Outfit Planner
│   │   │   ├── wardrobe.py         # Upload, Analyze + Cutout, CRUD, Similarity
│   │   │   └── weather.py          # Live Weather & Layering Advice
│   │   ├── services/
│   │   │   ├── seed_service.py     # Starter wardrobe generator (runs real CV/ML pipeline)
│   │   │   └── weather_service.py  # OpenWeatherMap + Open-Meteo current & 7-day forecasts
│   │   └── utils/security.py
│   ├── uploads/
│   ├── config.py
│   ├── Procfile
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/             # Navbar, Footer, Modals (Cutout Toggle, Flat-Lay Swap), Skeletons
│   │   ├── hooks/                  # useAuth (with demoLogin), useToast
│   │   ├── pages/                  # Landing, Auth, Wardrobe, AIStylist (+Capsule), Planner, Favourites, Analytics (+Gaps), Profile, About
│   │   ├── services/api.js
│   │   └── utils/constants.js
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
└── README.md
```

---

## Setup & Local Execution

### 1. Backend Setup
```bash
cd stylemate-ai/backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS / Linux:      source .venv/bin/activate
pip install -r requirements.txt
# macOS / Linux:
cp .env.example .env
# Windows Command Prompt:
copy .env.example .env
# Optional: add OPENWEATHER_API_KEY to .env
python run.py
```
Backend runs at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup
```bash
cd stylemate-ai/frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Cloud Deployment (Render + Vercel)

1. **Backend on Render**: Connect your GitHub repo using [render.yaml](render.yaml) (rootDir `backend`, start command `uvicorn run:app --host 0.0.0.0 --port $PORT`). Set `ALLOWED_ORIGINS` to your Vercel URL.
2. **Frontend on Vercel**: Import `frontend/` as the root directory (SPA routing configured via [frontend/vercel.json](frontend/vercel.json)) and set `VITE_API_URL` to your Render backend URL.
