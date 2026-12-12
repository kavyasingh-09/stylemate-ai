import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Camera,
  CloudSun,
  Layers,
  Loader2,
  Luggage,
  Palette,
  RefreshCw,
  Shirt,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const LOOKBOOK_PRESETS = {
  Minimal: {
    tag: "Minimal · College & Studio",
    match: "97.4%",
    topColor: "#FFFFFF",
    topStroke: "#242424",
    topName: "Ivory Oversized Shirt",
    bottomColor: "#242424",
    bottomName: "Tailored Charcoal Jeans",
    outerColor: "#B9A7E8",
    outerStroke: "#7E66C4",
    outerName: "Soft Lavender Cardigan",
    swatches: ["#FFFFFF", "#242424", "#B9A7E8", "#E6DFD3"],
    note: "Crisp ivory anchored by deep charcoal and a soft lavender knit layer — balanced contrast for mild 18°C overcast days.",
  },
  Streetwear: {
    tag: "Streetwear · Urban Casual",
    match: "95.8%",
    topColor: "#3A3C42",
    topStroke: "#18181B",
    topName: "Washed Charcoal Tee",
    bottomColor: "#486A94",
    bottomName: "Relaxed Indigo Denim",
    outerColor: "#D6C4A8",
    outerStroke: "#9E8B6E",
    outerName: "Sand Utility Overshirt",
    swatches: ["#3A3C42", "#486A94", "#D6C4A8", "#F4F4F0"],
    note: "Relaxed denim paired with washed charcoal and a sand overshirt — effortless street silhouette with tonal depth.",
  },
  "Old Money": {
    tag: "Elegant · Formal & Date",
    match: "98.1%",
    topColor: "#ECE5D6",
    topStroke: "#8C7D68",
    topName: "Silk Ivory Blouse",
    bottomColor: "#1C2A4A",
    bottomName: "Navy Tailored Trousers",
    outerColor: "#C19A6B",
    outerStroke: "#7A5B36",
    outerName: "Camel Trench Coat",
    swatches: ["#ECE5D6", "#1C2A4A", "#C19A6B", "#6E4A30"],
    note: "Warm camel layered over ivory and midnight navy — classic heritage palette tailored for formal meetings or evening dates.",
  },
  "Party Chic": {
    tag: "Evening · Party & Gallery",
    match: "96.2%",
    topColor: "#742030",
    topStroke: "#4B101C",
    topName: "Burgundy Satin Top",
    bottomColor: "#18181B",
    bottomName: "Sleek Black Trousers",
    outerColor: "#242424",
    outerStroke: "#7E66C4",
    outerName: "Tailored Cropped Blazer",
    swatches: ["#742030", "#18181B", "#B9A7E8", "#ECE5D6"],
    note: "Rich burgundy satin framed by sharp black tailoring — statement evening contrast with effortless polish.",
  },
};

const MARQUEE_ITEMS = [
  "TensorFlow MobileNetV2",
  "OpenCV GrabCut Cutouts",
  "CIELAB K-Means Colours",
  "7-Day Weather Planner",
  "Trip Capsule Mode",
  "Wardrobe Gap Insights",
  "1-Click Piece Swapper",
];

const STEPS = [
  {
    step: "01",
    title: "Digitize & AI-Cutout",
    desc: "Upload any garment photo. OpenCV GrabCut isolates the piece onto a studio backdrop while MobileNetV2 & K-Means auto-tag category and colours.",
  },
  {
    step: "02",
    title: "Style, Swap & Pack",
    desc: "Choose your occasion, weather, and aesthetic. Inspect flat-lay outfits, lock favourites, swap individual pieces, or pack a compact travel capsule.",
  },
  {
    step: "03",
    title: "Plan & Optimize",
    desc: "Schedule outfits onto your 7-day forecast calendar, log daily wears, and close closet gaps with interactive analytics.",
  },
];

export default function LandingPage() {
  const { user, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [heroView, setHeroView] = useState("after");
  const [mood, setMood] = useState("Minimal");
  const [demoLoading, setDemoLoading] = useState(false);

  const activeLook = LOOKBOOK_PRESETS[mood];

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await demoLogin();
      showToast("Entered the pre-seeded Guest Demo Studio!", "success");
      navigate("/wardrobe");
    } catch (err) {
      showToast(err.message || "Could not launch demo.", "error");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section with Atelier Grid */}
      <section className="relative atelier-grid border-b border-[#242424]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-panel text-xs font-medium text-[#242424]/85 soft-shadow">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>AI Digital Wardrobe & Personal Styling Atelier</span>
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.4rem] font-semibold tracking-tight text-[#242424] leading-[1.01]">
                Your Wardrobe.{" "}
                <span className="italic font-normal text-[#7E66C4] underline decoration-[#B9A7E8]/60 decoration-2 underline-offset-8">
                  Your Style.
                </span>{" "}
                Your AI Stylist.
              </h1>

              <p className="text-base sm:text-lg text-[#242424]/70 max-w-xl leading-relaxed">
                Transform everyday closet photos into a clean studio lookbook.
                Powered by computer vision, perceptual colour science, and
                7-day weather intelligence.
              </p>

              {/* Interactive Mood Switcher */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#242424]/50">
                  Preview Aesthetic Mood
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(LOOKBOOK_PRESETS).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setMood(preset);
                        setHeroView("after");
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        mood === preset
                          ? "bg-[#242424] text-[#F8F7F4] shadow-sm"
                          : "bg-white/85 border border-[#242424]/10 text-[#242424]/75 hover:border-[#7E66C4]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to={user ? "/wardrobe" : "/auth"}
                  className="px-7 py-3.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all flex items-center gap-2 soft-shadow-lg"
                >
                  {user ? "Open My Wardrobe" : "Get Started Free"}
                  <ArrowRight className="w-4 h-4 text-[#B9A7E8]" />
                </Link>
                {!user ? (
                  <button
                    type="button"
                    onClick={handleDemo}
                    disabled={demoLoading}
                    className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#B9A7E8]/45 to-[#E6DFD3]/70 hover:from-[#B9A7E8]/65 hover:to-[#E6DFD3] border border-[#7E66C4]/25 text-[#242424] text-sm font-semibold transition-all flex items-center gap-2 soft-shadow"
                  >
                    {demoLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#7E66C4]" />
                    )}
                    Try Live Demo
                  </button>
                ) : (
                  <Link
                    to="/stylist"
                    className="px-6 py-3.5 rounded-full glass-panel text-[#242424] text-sm font-semibold hover:border-[#7E66C4] transition-all"
                  >
                    Launch AI Stylist
                  </Link>
                )}
              </div>
            </motion.div>

            {/* Right Interactive Editorial Atelier Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              {/* Floating ambient lavender orb */}
              <div className="hidden sm:block absolute -top-8 -right-8 w-44 h-44 rounded-full bg-[#B9A7E8]/35 blur-3xl pointer-events-none" />

              <div className="relative rounded-[2.4rem] glass-panel p-6 sm:p-7 soft-shadow-lg space-y-5">
                {/* Top Atelier Control Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-1 rounded-full bg-[#F1EFEA] border border-[#242424]/8">
                    <button
                      type="button"
                      onClick={() => setHeroView("before")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        heroView === "before"
                          ? "bg-white text-[#242424] shadow-xs"
                          : "text-[#242424]/60"
                      }`}
                    >
                      Raw Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroView("after")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        heroView === "after"
                          ? "bg-[#242424] text-[#F8F7F4] shadow-xs"
                          : "text-[#242424]/60"
                      }`}
                    >
                      AI Studio Look
                    </button>
                  </div>

                  <span className="px-3.5 py-1.5 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B9A7E8]" />
                    {heroView === "after"
                      ? `${activeLook.match} Match`
                      : "GrabCut Scan"}
                  </span>
                </div>

                {heroView === "before" ? (
                  <div className="rounded-3xl bg-[#E8E2D7] p-6 border border-[#242424]/10 grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                    <div className="relative aspect-[4/5] rounded-2xl bg-gradient-to-b from-[#CFC6B8] to-[#B7ADA0] p-4 flex items-center justify-center overflow-hidden border border-[#242424]/15">
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#242424]/75 text-white text-[10px] font-medium">
                        Cluttered Background
                      </span>
                      <svg viewBox="0 0 120 120" className="w-32 h-32 drop-shadow-md">
                        <path
                          d="M35 24 L14 48 L26 58 L36 44 L36 96 L84 96 L84 44 L94 58 L106 48 L85 24 L69 20 C65 28 55 28 51 20 Z"
                          fill={activeLook.topColor}
                          stroke={activeLook.topStroke}
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7E66C4]">
                        Computer Vision Pipeline
                      </p>
                      <h3 className="font-editorial text-2xl font-semibold">
                        {activeLook.topName}
                      </h3>
                      <div className="space-y-2 text-xs text-[#242424]/80">
                        <div className="p-2.5 rounded-xl bg-white/85 flex justify-between">
                          <span>MobileNetV2</span>
                          <span className="font-semibold">Tops · 92%</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/85 flex justify-between">
                          <span>K-Means Palette</span>
                          <span className="font-semibold">3 Swatches</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/85 flex justify-between">
                          <span>Studio Cutout</span>
                          <span className="font-semibold text-emerald-700">Ready ✓</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    key={mood}
                    initial={{ opacity: 0.5, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-[#7E66C4]">
                        {activeLook.tag}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {activeLook.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-[#242424]/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* 3-piece Layered Studio Cards */}
                    <div className="grid grid-cols-3 gap-3.5">
                      <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/8 flex flex-col items-center justify-between aspect-[3/4] hover:-translate-y-1 transition-transform">
                        <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                          Tops
                        </span>
                        <svg viewBox="0 0 120 120" className="w-20 h-20">
                          <path
                            d="M35 24 L14 48 L26 58 L36 44 L36 96 L84 96 L84 44 L94 58 L106 48 L85 24 L69 20 C65 28 55 28 51 20 Z"
                            fill={activeLook.topColor}
                            stroke={activeLook.topStroke}
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <p className="text-[11px] font-semibold truncate w-full text-center">
                          {activeLook.topName}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/8 flex flex-col items-center justify-between aspect-[3/4] hover:-translate-y-1 transition-transform">
                        <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                          Bottoms
                        </span>
                        <svg viewBox="0 0 120 120" className="w-20 h-20">
                          <path
                            d="M36 18 L84 18 L89 102 L65 102 L60 52 L55 102 L31 102 Z"
                            fill={activeLook.bottomColor}
                            stroke="#141414"
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <p className="text-[11px] font-semibold truncate w-full text-center">
                          {activeLook.bottomName}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/8 flex flex-col items-center justify-between aspect-[3/4] hover:-translate-y-1 transition-transform">
                        <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                          Outerwear
                        </span>
                        <svg viewBox="0 0 120 120" className="w-20 h-20">
                          <path
                            d="M38 20 L16 56 L28 62 L38 42 L34 102 L86 102 L82 42 L92 62 L104 56 L82 20 L68 18 L60 38 L52 18 Z"
                            fill={activeLook.outerColor}
                            stroke={activeLook.outerStroke}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <p className="text-[11px] font-semibold truncate w-full text-center">
                          {activeLook.outerName}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4 border border-[#242424]/8 flex items-start gap-3">
                      <Palette className="w-4 h-4 text-[#7E66C4] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#242424]/75 leading-relaxed">
                        "{activeLook.note}"
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Capability Strip */}
      <div className="border-b border-[#242424]/10 bg-white/80 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#242424]/60">
          {MARQUEE_ITEMS.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9A7E8]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Asymmetric Editorial Bento Feature Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7E66C4] mb-2">
              The Atelier Suite
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
              Crafted like a luxury fashion studio
            </h2>
          </div>
          <p className="text-sm text-[#242424]/65 max-w-md">
            Computer vision, perceptual colour harmony, and weather-aware
            planning working together in one cohesive workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bento 1: Dark Flagship Vision Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-7 rounded-[2rem] bg-[#242424] text-[#F8F7F4] p-7 sm:p-8 soft-shadow-lg flex flex-col justify-between gap-6 relative overflow-hidden"
          >
            <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-[#B9A7E8]/20 blur-3xl pointer-events-none" />
            <div className="space-y-3 max-w-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-[#B9A7E8]">
                <Camera className="w-3.5 h-3.5" /> TensorFlow + OpenCV GrabCut
              </div>
              <h3 className="font-editorial text-3xl font-semibold">
                Zero-Effort Closet Digitization & Studio Cutouts
              </h3>
              <p className="text-sm text-[#F8F7F4]/70 leading-relaxed">
                Upload messy wardrobe snapshots. Our vision pipeline removes
                background clutter, predicts category & garment labels, and
                extracts 3 K-Means colour swatches in CIELAB space.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Category", val: "Outerwear" },
                { label: "Dominant Hex", val: "#B9A7E8" },
                { label: "Embedding", val: "1280-dim" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/8 border border-white/10 p-3.5"
                >
                  <p className="text-[11px] text-[#F8F7F4]/55">{stat.label}</p>
                  <p className="text-sm font-semibold mt-0.5 text-[#B9A7E8]">
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bento 2: Lavender Flat-Lay Swapper & Capsule */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.06 }}
            className="lg:col-span-5 rounded-[2rem] bg-gradient-to-br from-[#B9A7E8]/40 via-[#EFEAF9] to-white border border-[#242424]/8 p-7 sm:p-8 soft-shadow flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#242424] text-[#B9A7E8] flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-3xl font-semibold text-[#242424]">
                Flat-Lay Swapper & Trip Capsule
              </h3>
              <p className="text-sm text-[#242424]/75 leading-relaxed">
                Lock pieces you love, swap any single item in 1 click with live
                score updates, or pack a compact 6-piece travel capsule.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-full bg-white text-xs font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#7E66C4]" /> Lock & Swap
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white text-xs font-semibold flex items-center gap-1.5">
                <Luggage className="w-3.5 h-3.5 text-[#7E66C4]" /> 3–7 Day Capsule
              </span>
            </div>
          </motion.div>

          {/* Bento 3: 7-Day Weather Planner */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-5 rounded-[2rem] bg-white border border-[#242424]/8 p-7 sm:p-8 soft-shadow flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6DFD3]/70 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-[#242424]" />
              </div>
              <h3 className="font-editorial text-3xl font-semibold">
                7-Day Forecast Outfit Planner
              </h3>
              <p className="text-sm text-[#242424]/65 leading-relaxed">
                Plan your entire week against real city temperatures and rain
                forecasts with automatic layering suggestions.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { day: "Mon", temp: "19°C", cond: "Sunny" },
                { day: "Tue", temp: "13°C", cond: "Rainy" },
                { day: "Wed", temp: "10°C", cond: "Cold" },
              ].map((d) => (
                <div
                  key={d.day}
                  className="rounded-2xl bg-[#F8F7F4] p-2.5 border border-[#242424]/6"
                >
                  <p className="text-[10px] font-semibold uppercase text-[#7E66C4]">
                    {d.day}
                  </p>
                  <p className="text-sm font-semibold">{d.temp}</p>
                  <p className="text-[10px] text-[#242424]/55">{d.cond}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bento 4: Analytics & Wardrobe Gap Insights */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.06 }}
            className="lg:col-span-7 rounded-[2rem] studio-banner border border-[#242424]/8 p-7 sm:p-8 soft-shadow flex flex-col justify-between gap-6"
          >
            <div className="space-y-3 max-w-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold text-[#242424]">
                <BarChart3 className="w-3.5 h-3.5 text-[#7E66C4]" /> Wardrobe Intelligence
              </div>
              <h3 className="font-editorial text-3xl font-semibold">
                Analytics & Wardrobe Gap Insights
              </h3>
              <p className="text-sm text-[#242424]/65 leading-relaxed">
                Track category balance, dominant colours, and most-worn items—plus
                smart gap alerts showing which staple piece unlocks the most new
                outfits.
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F4] border border-[#242424]/8 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold">
                  High Impact Gap
                </span>
                <span className="text-xs font-medium text-[#242424]">
                  Missing Rainy Outerwear · Recommended: Beige Trench Coat
                </span>
              </div>
              <span className="text-xs font-semibold text-[#7E66C4]">
                92% Readiness
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-[2.4rem] bg-[#242424] text-[#F8F7F4] p-8 sm:p-12 lg:p-14 soft-shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#B9A7E8]/15 blur-3xl pointer-events-none" />
          <div className="max-w-2xl mb-10 relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B9A7E8] mb-2">
              How It Works
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold">
              From closet clutter to runway-ready curation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl bg-white/6 border border-white/10 p-6 space-y-3 hover:bg-white/10 transition-colors"
              >
                <span className="font-editorial text-4xl text-[#B9A7E8] font-semibold block">
                  {item.step}
                </span>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-[#F8F7F4]/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 relative">
            <div className="flex items-center gap-3">
              <Shirt className="w-5 h-5 text-[#B9A7E8]" />
              <span className="text-sm text-[#F8F7F4]/80">
                Experience the complete studio in 1 click or create your personal closet.
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {!user && (
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="px-5 py-3 rounded-full bg-white/12 hover:bg-white/20 text-[#F8F7F4] text-sm font-medium transition-colors"
                >
                  Try Live Demo
                </button>
              )}
              <Link
                to={user ? "/wardrobe" : "/auth"}
                className="px-6 py-3 rounded-full bg-[#B9A7E8] text-[#242424] text-sm font-semibold hover:bg-[#cbbcf0] transition-colors flex items-center gap-2"
              >
                Start Styling Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
