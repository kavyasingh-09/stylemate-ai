# STYLEMATE AI — Intelligent Digital Wardrobe & AI Outfit Recommendation Platform

**STYLEMATE AI** is a full-stack, AI-powered wardrobe management and personal styling web application. Users can digitize their closet with automatic garment recognition and dominant colour extraction, generate weather- and occasion-aware outfit recommendations, inspect styling compatibility breakdowns, save favourite looks, and track wardrobe analytics.

---

## Features

- **Editorial Fashion-Tech Interface**: Warm off-white (`#F8F7F4`), deep charcoal (`#242424`), soft lavender (`#B9A7E8`), and muted beige palette with responsive layouts, Framer Motion transitions, skeleton loaders, and toast notifications.
- **User Authentication**: Sign up, login, logout, profile customization (default style aesthetic & city), PBKDF2-SHA256 password hashing, and JWT bearer authentication.
- **My Digital Wardrobe**:
  - Upload clothing images with instant preview before saving.
  - Real-time search, category filters (`Tops`, `Bottoms`, `Dresses`, `Shoes`, `Accessories`, `Outerwear`), colour filters, edit & delete actions, and total item counts.
  - Optional 1-click **Load Starter Wardrobe** (generates 10 studio garment items and processes them through the live AI vision pipeline).
- **Real AI Clothing Recognition Pipeline**:
  - **OpenCV Foreground Segmentation**: Isolates garments from plain/studio backgrounds in CIELAB space before inference.
  - **TensorFlow MobileNetV2 (ImageNet)**: Classifies garments, maps top ImageNet predictions to wardrobe categories & clothing types, and extracts a 1280-dimensional L2-normalized image embedding.
  - **Scikit-Learn K-Means Dominant Colour Detection**: Clusters foreground pixels (`k=3`) and maps centroids in perceptual CIELAB space to a 21-shade fashion colour palette.
  - Users can review and override any AI prediction before saving.
- **AI Outfit Generator & Details**:
  - Select **Occasion** (`College`, `Party`, `Casual`, `Formal`, `Date`, `Travel`), **Weather** (`Sunny`, `Rainy`, `Cold`, `Cloudy`), **Style** (`Minimal`, `Streetwear`, `Casual`, `Elegant`, `Sporty`), and optional **Preferred Colour**.
  - Ranks outfit combinations across **Colour Harmony**, **Occasion Fit**, **Weather & Layering Suitability**, and **Style / Embedding Cosine Similarity**, returning explanations and compatibility scores.
  - Click any outfit card to inspect selected items, colour palette, suitable occasions, score breakdown, save to favourites, or log **"Wear / Reuse Today"**.
- **Live Weather Integration**:
  - Uses **OpenWeatherMap** when `OPENWEATHER_API_KEY` is configured in `backend/.env`, and automatically falls back to **Open-Meteo** (no API key required) for live city temperature and layering guidance.
- **Favourite Outfits & Wardrobe Analytics**:
  - Save, view, reuse, and delete favourite outfits.
  - Interactive Recharts dashboard for Category Distribution, Favourite Colours, Most Frequently Used Pieces, and Popular Outfit Combinations.

---

## Project Structure

```text
stylemate-ai/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── recommender.py      # Multi-factor outfit scoring & cosine similarity engine
│   │   │   └── vision.py           # MobileNetV2 + OpenCV segmentation + K-Means colours
│   │   ├── models/
│   │   │   └── tables.py           # SQLAlchemy ORM: User, Clothing, Outfit, OutfitItem, Favourite
│   │   ├── routes/
│   │   │   ├── analytics.py
│   │   │   ├── auth.py
│   │   │   ├── outfits.py
│   │   │   ├── wardrobe.py
│   │   │   └── weather.py
│   │   ├── services/
│   │   │   ├── seed_service.py     # Starter wardrobe generator (runs real CV/ML pipeline)
│   │   │   └── weather_service.py  # OpenWeatherMap + Open-Meteo integration
│   │   ├── utils/
│   │   │   └── security.py         # Password hashing & JWT auth helpers
│   │   ├── __init__.py             # FastAPI app factory
│   │   └── database.py             # SQLite + SQLAlchemy session setup
│   ├── uploads/                    # Uploaded garment images
│   ├── config.py
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/             # Navbar, Footer, Modals, Skeletons, ProtectedRoute
│   │   ├── hooks/                  # useAuth, useToast
│   │   ├── pages/                  # Landing, Auth, Wardrobe, AIStylist, Favourites, Analytics, Profile, About
│   │   ├── services/               # REST API client
│   │   ├── utils/                  # Shared constants
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Setup & Installation

### Prerequisites
- Python 3.10+ (tested on Python 3.14)
- Node.js 18+ and npm

### 1. Backend Setup

```bash
cd stylemate-ai/backend
python -m venv .venv
```

Activate the virtual environment:
- **Windows PowerShell**: `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux**: `source .venv/bin/activate`

Install dependencies:
```bash
pip install -r requirements.txt
```

Configure environment variables (optional — works out of the box with Open-Meteo weather):
```bash
copy .env.example .env   # On macOS/Linux: cp .env.example .env
```
Edit `backend/.env` if you want to set your own `SECRET_KEY` or `OPENWEATHER_API_KEY`:
- To use OpenWeatherMap, create a free API key at https://openweathermap.org/api and set `OPENWEATHER_API_KEY=your_key_here`.
- Leave `OPENWEATHER_API_KEY=` blank to use the built-in Open-Meteo live weather integration with no key required.

Start the FastAPI backend server:
```bash
python run.py
```
The API runs at `http://127.0.0.1:8000` (interactive docs at `http://127.0.0.1:8000/docs`).
Note: On the very first garment analysis, TensorFlow downloads and caches the pretrained MobileNetV2 ImageNet weights into `backend/.keras_cache/`.

### 2. Frontend Setup

In a new terminal:
```bash
cd stylemate-ai/frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api/*` and `/uploads/*` requests directly to `http://127.0.0.1:8000`.
