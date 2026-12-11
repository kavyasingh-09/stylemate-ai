import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CloudSun, Cpu, Database, Layers, Palette, Sparkles } from "lucide-react";

const MODULES = [
  {
    icon: Cpu,
    title: "1. Pretrained Vision Classification (TensorFlow MobileNetV2)",
    body: "Uploaded garment photos undergo OpenCV foreground segmentation to isolate the clothing item from plain backdrops, then pass through MobileNetV2 (ImageNet weights) to extract both semantic garment predictions and a 1280-dimensional visual embedding vector.",
  },
  {
    icon: Palette,
    title: "2. Dominant Colour Extraction (OpenCV + K-Means + CIELAB)",
    body: "Foreground pixels are clustered using Scikit-Learn K-Means (k=3) and matched in perceptual CIELAB colour space against a curated 21-shade fashion palette so white/studio borders do not skew garment colour detection.",
  },
  {
    icon: Layers,
    title: "3. Multi-Factor Outfit Recommendation Engine",
    body: "Candidate combinations (Top + Bottom + Shoes or Dress + Shoes, plus weather-driven Outerwear & Accessories) are scored across Colour Harmony, Occasion Fit, Weather Layering, Style Affinity, and Cosine Similarity over MobileNetV2 embeddings.",
  },
  {
    icon: CloudSun,
    title: "4. Real-Time Weather Adaptation",
    body: "Integrates with OpenWeatherMap (via OPENWEATHER_API_KEY) and falls back seamlessly to Open-Meteo live forecasts so cold, rainy, or hot days automatically adjust layering and fabric recommendations.",
  },
  {
    icon: Database,
    title: "5. Relational Wardrobe & Analytics Storage",
    body: "Backed by SQLite and SQLAlchemy ORM across Users, Clothing, Outfits, OutfitItems, and Favourites tables with secure PBKDF2 password hashing and JWT authentication.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Architecture & AI Pipeline
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
          How STYLEMATE AI Works Under the Hood
        </h1>
        <p className="text-base text-[#242424]/70 max-w-2xl leading-relaxed">
          STYLEMATE AI combines deep computer vision, perceptual colour science,
          and a multi-objective styling recommender into a responsive full-stack
          wardrobe studio.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-5">
        {MODULES.map((m) => (
          <div
            key={m.title}
            className="rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow flex flex-col sm:flex-row gap-5 items-start"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#E6DFD3]/70 flex items-center justify-center shrink-0">
              <m.icon className="w-6 h-6 text-[#242424]" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[#242424]">{m.title}</h2>
              <p className="text-sm text-[#242424]/70 leading-relaxed">{m.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-[#242424] text-[#F8F7F4] p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-editorial text-2xl font-semibold">
            Try the AI Wardrobe Pipeline Yourself
          </h3>
          <p className="text-sm text-[#F8F7F4]/70">
            Upload a garment photo or load our 10-piece starter wardrobe in seconds.
          </p>
        </div>
        <Link
          to="/wardrobe"
          className="px-6 py-3 rounded-full bg-[#B9A7E8] text-[#242424] text-sm font-semibold hover:bg-[#cbbcf0] transition-colors shrink-0"
        >
          Go to My Wardrobe
        </Link>
      </div>
    </div>
  );
}
