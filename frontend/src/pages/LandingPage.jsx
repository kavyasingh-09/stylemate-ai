import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Camera,
  CloudSun,
  Loader2,
  Palette,
  Shirt,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const FEATURES = [
  {
    icon: Camera,
    title: "AI Recognition & Studio Cutouts",
    desc: "Upload any clothing photo and our MobileNetV2 + OpenCV GrabCut pipeline removes messy backdrops, predicts category, and extracts K-Means colours.",
  },
  {
    icon: Wand2,
    title: "Personalized Outfit & Swap Engine",
    desc: "Combines colour harmony theory, occasion tags, and image embeddings to rank complete looks—plus lock & swap any single piece.",
  },
  {
    icon: CloudSun,
    title: "Weather Layering & Trip Capsule",
    desc: "Syncs 7-day forecasts for the Weekly Planner and packs compact mix-and-match travel capsules tuned to your destination weather.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Wardrobe Gaps",
    desc: "Discover your most-worn pieces, dominant colour signature, and actionable wardrobe gap alerts to maximize outfit combinations.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Digitize & AI-Cutout",
    desc: "Snap or upload your clothes. OpenCV generates a clean studio cutout while MobileNetV2 and K-Means detect category, labels, and colours.",
  },
  {
    step: "02",
    title: "Style, Swap & Plan",
    desc: "Pick your occasion and weather, customize looks by swapping individual pieces, or pack a compact travel capsule.",
  },
  {
    step: "03",
    title: "Schedule & Optimize",
    desc: "Assign outfits to your 7-day weather-synced planner, save favourites, and close closet gaps with analytics.",
  },
];

const MARQUEE_ITEMS = [
  "TensorFlow MobileNetV2",
  "OpenCV Studio Cutouts",
  "CIELAB K-Means Colour Science",
  "7-Day Weather Planner",
  "Capsule Packing Mode",
  "Wardrobe Gap Insights",
  "1-Click Piece Swapping",
];

export default function LandingPage() {
  const { user, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [heroView, setHeroView] = useState("after");
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await demoLogin();
      showToast("Welcome to the pre-seeded Guest Demo Studio!", "success");
      navigate("/wardrobe");
    } catch (err) {
      showToast(err.message || "Could not launch demo.", "error");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-18 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#242424]/10 text-xs font-medium text-[#242424]/80 soft-shadow">
              <Sparkles className="w-3.5 h-3.5 text-[#7E66C4]" />
              <span>AI-Powered Digital Wardrobe & Outfit Studio</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.15rem] font-semibold tracking-tight text-[#242424] leading-[1.04]">
              Your Wardrobe.{" "}
              <span className="italic font-normal text-[#7E66C4]">Your Style.</span>{" "}
              Your AI Stylist.
            </h1>

            <p className="text-base sm:text-lg text-[#242424]/70 max-w-xl leading-relaxed">
              Turn your closet into an intelligent styling studio. Upload your
              clothes, remove messy backgrounds automatically, and get curated
              outfit recommendations tailored to weather, colour harmony, and
              every occasion.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={user ? "/wardrobe" : "/auth"}
                className="px-7 py-3.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all flex items-center gap-2 soft-shadow"
              >
                Get Started
                <ArrowRight className="w-4 h-4 text-[#B9A7E8]" />
              </Link>
              {!user ? (
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="px-6 py-3.5 rounded-full bg-[#B9A7E8]/35 hover:bg-[#B9A7E8]/55 border border-[#7E66C4]/25 text-[#242424] text-sm font-semibold transition-all flex items-center gap-2"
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
                  className="px-6 py-3.5 rounded-full bg-white border border-[#242424]/12 text-[#242424] text-sm font-medium hover:border-[#B9A7E8] transition-all"
                >
                  Open AI Stylist
                </Link>
              )}
            </div>

            <div className="pt-4 grid grid-cols-3 gap-6 max-w-md border-t border-[#242424]/10">
              <div>
                <p className="font-editorial text-2xl font-semibold">MobileNetV2</p>
                <p className="text-xs text-[#242424]/55">Garment Vision</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold">GrabCut</p>
                <p className="text-xs text-[#242424]/55">Studio Cutouts</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold">7-Day Sync</p>
                <p className="text-xs text-[#242424]/55">Planner & Capsule</p>
              </div>
            </div>
          </motion.div>

          {/* Right Fashion-Tech Interactive Before/After Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[2.2rem] bg-gradient-to-br from-[#E6DFD3]/70 via-white to-[#B9A7E8]/25 p-6 sm:p-8 border border-[#242424]/8 soft-shadow-lg space-y-5">
              {/* Toggle Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-full bg-[#F1EFEA] border border-[#242424]/8">
                  <button
                    type="button"
                    onClick={() => setHeroView("before")}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
                      heroView === "before"
                        ? "bg-white text-[#242424] shadow-xs"
                        : "text-[#242424]/60"
                    }`}
                  >
                    Before: Raw Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroView("after")}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
                      heroView === "after"
                        ? "bg-[#242424] text-[#F8F7F4] shadow-xs"
                        : "text-[#242424]/60"
                    }`}
                  >
                    After: AI Studio Look
                  </button>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#B9A7E8]/35 text-[#242424] text-xs font-semibold">
                  {heroView === "after" ? "96.4% Style Match" : "Analyzing Image..."}
                </span>
              </div>

              {heroView === "before" ? (
                <div className="rounded-2xl bg-[#E9E4DC] p-6 border border-[#242424]/10 grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                  <div className="relative aspect-[4/5] rounded-2xl bg-gradient-to-b from-[#D5CEC2] to-[#C2B9AA] p-4 flex items-center justify-center overflow-hidden border border-[#242424]/15">
                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#242424]/70 text-white text-[10px]">
                      Room Backdrop
                    </div>
                    <svg viewBox="0 0 120 120" className="w-32 h-32 drop-shadow-md">
                      <path
                        d="M35 24 L14 48 L26 58 L36 44 L36 96 L84 96 L84 44 L94 58 L106 48 L85 24 L69 20 C65 28 55 28 51 20 Z"
                        fill="#FFFFFF"
                        stroke="#242424"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7E66C4]">
                      Step 1 · Computer Vision Scan
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold">
                      Raw Closet Upload
                    </h3>
                    <div className="space-y-2 text-xs text-[#242424]/75">
                      <div className="p-2.5 rounded-xl bg-white/80 flex justify-between">
                        <span>MobileNetV2 Label</span>
                        <span className="font-semibold">Oversized Shirt (91%)</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/80 flex justify-between">
                        <span>K-Means Dominant</span>
                        <span className="font-semibold">Ivory White #F4F4F0</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/80 flex justify-between">
                        <span>GrabCut Cutout</span>
                        <span className="font-semibold text-emerald-700">Ready ✓</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* 3-piece Studio Cutout Grid */}
                  <div className="grid grid-cols-3 gap-3.5">
                    <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/6 flex flex-col items-center justify-between aspect-[3/4]">
                      <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                        Tops
                      </span>
                      <svg viewBox="0 0 120 120" className="w-20 h-20">
                        <path
                          d="M35 24 L14 48 L26 58 L36 44 L36 96 L84 96 L84 44 L94 58 L106 48 L85 24 L69 20 C65 28 55 28 51 20 Z"
                          fill="#FFFFFF"
                          stroke="#242424"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                        <line x1="60" y1="28" x2="60" y2="95" stroke="#D6CBB9" strokeWidth="2" />
                      </svg>
                      <div className="w-full">
                        <p className="text-[11px] font-semibold truncate">Oversized Shirt</p>
                        <p className="text-[10px] text-[#242424]/55">Studio Cutout</p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/6 flex flex-col items-center justify-between aspect-[3/4]">
                      <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                        Bottoms
                      </span>
                      <svg viewBox="0 0 120 120" className="w-20 h-20">
                        <path
                          d="M36 18 L84 18 L89 102 L65 102 L60 52 L55 102 L31 102 Z"
                          fill="#242424"
                          stroke="#141414"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="w-full">
                        <p className="text-[11px] font-semibold truncate">Tailored Jeans</p>
                        <p className="text-[10px] text-[#242424]/55">Deep Charcoal</p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F8F7F4] p-4 border border-[#242424]/6 flex flex-col items-center justify-between aspect-[3/4]">
                      <span className="self-start text-[10px] font-semibold uppercase tracking-wider text-[#242424]/45">
                        Outerwear
                      </span>
                      <svg viewBox="0 0 120 120" className="w-20 h-20">
                        <path
                          d="M38 20 L16 56 L28 62 L38 42 L34 102 L86 102 L82 42 L92 62 L104 56 L82 20 L68 18 L60 38 L52 18 Z"
                          fill="#B9A7E8"
                          stroke="#7E66C4"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="w-full">
                        <p className="text-[11px] font-semibold truncate">Knit Cardigan</p>
                        <p className="text-[10px] text-[#242424]/55">Soft Lavender</p>
                      </div>
                    </div>
                  </div>

                  {/* AI Stylist Explanation Preview */}
                  <div className="rounded-2xl bg-white p-4 border border-[#242424]/8 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-[#7E66C4]" />
                        Colour Harmony: Classic Neutral + Lavender Accent
                      </span>
                      <div className="flex -space-x-1">
                        <span className="w-4 h-4 rounded-full bg-[#F8F7F4] border border-[#242424]/20" />
                        <span className="w-4 h-4 rounded-full bg-[#242424] border border-white" />
                        <span className="w-4 h-4 rounded-full bg-[#B9A7E8] border border-white" />
                      </div>
                    </div>
                    <p className="text-xs text-[#242424]/70 leading-relaxed">
                      "Your crisp white oversized shirt pairs effortlessly with
                      black tailored jeans and a soft lavender cardigan — ideal
                      for a minimal college day in mild 18°C cloudy weather."
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Capability Strip */}
      <div className="border-y border-[#242424]/10 bg-white/75 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#242424]/60">
          {MARQUEE_ITEMS.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9A7E8]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7E66C4] mb-2">
              Capabilities
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#242424]">
              Designed like a personal fashion studio
            </h2>
          </div>
          <p className="text-sm text-[#242424]/65 max-w-md">
            Every recommendation is grounded in your real garments, visual
            embeddings, and live atmospheric data.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feat, idx) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="rounded-3xl bg-white p-6 border border-[#242424]/8 soft-shadow hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#B9A7E8]/25 flex items-center justify-center mb-5">
                <feat.icon className="w-5 h-5 text-[#242424]" />
              </div>
              <h3 className="font-semibold text-base text-[#242424] mb-2">
                {feat.title}
              </h3>
              <p className="text-sm text-[#242424]/65 leading-relaxed">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-[2.2rem] bg-[#242424] text-[#F8F7F4] p-8 sm:p-12 lg:p-14 soft-shadow-lg">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B9A7E8] mb-2">
              How It Works
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
              From closet clutter to effortless daily looks in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white/6 border border-white/10 p-6 space-y-3"
              >
                <span className="font-editorial text-3xl text-[#B9A7E8] font-semibold">
                  {item.step}
                </span>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-[#F8F7F4]/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Shirt className="w-5 h-5 text-[#B9A7E8]" />
              <span className="text-sm text-[#F8F7F4]/80">
                Ready to curate your digital closet?
              </span>
            </div>
            <Link
              to={user ? "/wardrobe" : "/auth"}
              className="px-6 py-3 rounded-full bg-[#B9A7E8] text-[#242424] text-sm font-semibold hover:bg-[#cbbcf0] transition-colors flex items-center gap-2"
            >
              Start Building Your Wardrobe
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
