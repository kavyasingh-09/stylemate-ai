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
  Palette,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const STEPS = [
  {
    num: "01",
    title: "Digitize & Remove Backdrops",
    desc: "Upload photos of your real garments. OpenCV GrabCut isolates each piece while MobileNetV2 and K-Means detect category and dominant shades.",
    image: "/editorial/look-wardrobe.jpg",
  },
  {
    num: "02",
    title: "AI Colour & Weather Pairing",
    desc: "Our recommendation engine evaluates occasion fit, CIELAB colour harmony, and live forecast layering rules to score every combination.",
    image: "/editorial/look-elegant.jpg",
  },
  {
    num: "03",
    title: "Compose, Plan & Track",
    desc: "Refine outfits in the Mix & Match studio, schedule them onto your 7-day planner, save moodboard looks, and spot closet gaps.",
    image: "/editorial/atelier-drape.jpg",
  },
];

const FEATURED_LOOKS = [
  {
    title: "Minimal Ivory & Sage Tailoring",
    tag: "Formal · 97% Match",
    palette: ["#F4F4F0", "#89C9A3", "#D9CBB9", "#252525"],
    image: "/editorial/look-minimal.jpg",
    note: "Structured suiting balanced with tonal neutrals for crisp studio days.",
  },
  {
    title: "Beige Blazer & Leather Tote",
    tag: "College & Work · 96% Match",
    palette: ["#D9CBB9", "#252525", "#6E4A30", "#F8F6F1"],
    image: "/editorial/look-elegant.jpg",
    note: "Effortless oatmeal layering anchored with tailored grey trousers.",
  },
  {
    title: "Belted Olive Trench Silhouette",
    tag: "Rainy Evening · 95% Match",
    palette: ["#687244", "#252525", "#C7B8E8", "#EEE9DF"],
    image: "/editorial/hero-editorial.jpg",
    note: "Transitional weather outerwear paired with sleek monochrome layers.",
  },
];

const GALLERY_IMAGES = [
  { src: "/editorial/look-elegant.jpg", label: "Tailored Capsule", span: "md:row-span-2" },
  { src: "/editorial/look-minimal.jpg", label: "Editorial Suiting", span: "" },
  { src: "/editorial/atelier-drape.jpg", label: "Sculpted Drape", span: "md:row-span-2" },
  { src: "/editorial/look-wardrobe.jpg", label: "Linen Minimalism", span: "" },
];

const FEATURES = [
  {
    icon: Camera,
    title: "AI Garment Recognition",
    desc: "MobileNetV2 classification with OpenCV GrabCut studio cutouts and editable colour palettes.",
  },
  {
    icon: Wand2,
    title: "Personal AI Stylist",
    desc: "Multi-factor scoring across occasion, weather, style aesthetic, and image embeddings.",
  },
  {
    icon: Layers,
    title: "Mix & Match Studio",
    desc: "Build outfits interactively across Tops, Bottoms, Shoes & Accessories with live scoring.",
  },
  {
    icon: Calendar,
    title: "7-Day Outfit Planner",
    desc: "Schedule your week synced to real-time temperature and rain forecasts.",
  },
  {
    icon: Palette,
    title: "Style Moodboard",
    desc: "Pinterest-inspired masonry gallery with saved palettes, collections, and personal notes.",
  },
  {
    icon: BarChart3,
    title: "Closet Analytics & Gaps",
    desc: "Track category balance, most-worn items, and high-impact wardrobe essentials.",
  },
];

const STATS = [
  { value: "21", label: "CIELAB Fashion Shades" },
  { value: "1280", label: "Embedding Dimensions" },
  { value: "7-Day", label: "Live Forecast Sync" },
  { value: "6", label: "Occasion Profiles" },
];

export default function LandingPage() {
  const { user, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await demoLogin();
      showToast("Welcome to your pre-seeded Guest Studio!", "success");
      navigate("/dashboard");
    } catch (err) {
      showToast(err.message || "Could not launch demo studio.", "error");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="bg-[#F8F6F1] text-[#252525]">
      {/* 1. Split Editorial Hero Section */}
      <section className="relative atelier-grid border-b border-[#E8E3DA] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E8E3DA] text-xs font-medium text-[#77736D] soft-shadow">
                <Sparkles className="w-3.5 h-3.5 text-[#252525]" />
                <span>Editorial Digital Wardrobe · Issue 2026</span>
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.5rem] font-semibold tracking-tight text-[#252525] leading-[1.03]">
                Less Time Deciding.{" "}
                <span className="italic font-normal text-[#77736D]">
                  More Time Styling.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#77736D] max-w-lg leading-relaxed">
                Your wardrobe, reimagined with the power of AI. Organize every
                piece, harmonize your colour palette, and step out in looks
                curated for your day’s forecast.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={user ? "/wardrobe" : "/auth"}
                  className="px-7 py-3.5 rounded-full bg-[#252525] text-[#F8F6F1] text-sm font-medium hover:bg-[#3a3a3a] transition-all flex items-center gap-2 soft-shadow-lg"
                >
                  Explore My Wardrobe
                  <ArrowRight className="w-4 h-4 text-[#C7B8E8]" />
                </Link>
                <Link
                  to={user ? "/stylist" : "/auth"}
                  className="px-7 py-3.5 rounded-full bg-[#C7B8E8]/55 hover:bg-[#C7B8E8]/80 border border-[#C7B8E8] text-[#252525] text-sm font-semibold transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Meet Your AI Stylist
                </Link>
              </div>

              {!user && (
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#77736D] hover:text-[#252525] underline underline-offset-4 transition-colors"
                >
                  {demoLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Or preview instantly with a 1-Click Live Demo Wardrobe →
                </button>
              )}
            </motion.div>

            {/* Right Editorial Photography + Floating Preview Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Main Hero Photograph */}
                <div className="relative rounded-[2.2rem] overflow-hidden border border-[#E8E3DA] soft-shadow-lg aspect-[4/5] bg-[#EEE9DF]">
                  <img
                    src="/editorial/look-elegant.jpg"
                    alt="Minimalist editorial fashion outfit"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/35 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-semibold">
                        Outfit of the Day
                      </p>
                      <p className="font-editorial text-2xl font-medium">
                        Beige Tailored Minimalism
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/90 text-[#252525] text-xs font-semibold">
                      97% Match
                    </span>
                  </div>
                </div>

                {/* Floating Card 1: Top Left Weather + Suggestion */}
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.35 }}
                  className="hidden sm:flex items-center gap-3 absolute top-8 -left-8 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8E3DA] p-3.5 soft-shadow-lg"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#252525] text-[#C7B8E8] flex items-center justify-center shrink-0">
                    <CloudSun className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#252525]">18°C · Mild</p>
                    <p className="text-[11px] text-[#77736D]">Layer with light blazer</p>
                  </div>
                </motion.div>

                {/* Floating Card 2: Bottom Right Clothing Preview */}
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.45 }}
                  className="hidden sm:block absolute -bottom-6 -right-4 w-48 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8E3DA] p-3 soft-shadow-lg space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#77736D]">
                      Detected Piece
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D9CBB9] border border-[#252525]/20" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/editorial/atelier-drape.jpg"
                      alt="Ivory silhouette"
                      className="w-11 h-14 rounded-xl object-cover border border-[#E8E3DA]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">Ivory Knit</p>
                      <p className="text-[10px] text-[#77736D]">MobileNetV2 · 94%</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Statistics Strip */}
      <section className="bg-white border-b border-[#E8E3DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center space-y-1">
              <p className="font-editorial text-4xl font-semibold text-[#252525]">
                {s.value}
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-[#77736D]">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How STYLEMATE AI Works (3-step Visual Explanation) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77736D]">
              How STYLEMATE AI Works
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
              Three steps to effortless styling
            </h2>
          </div>
          <p className="text-sm text-[#77736D] max-w-md leading-relaxed">
            Built like a luxury fashion magazine, powered by a real computer
            vision and multi-factor recommendation backend.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {STEPS.map((st, idx) => (
            <motion.div
              key={st.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="rounded-3xl bg-white border border-[#E8E3DA] overflow-hidden soft-shadow group"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EEE9DF]">
                <img
                  src={st.image}
                  alt={st.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-2.5">
                <span className="font-editorial text-3xl font-semibold text-[#D9CBB9]">
                  {st.num}
                </span>
                <h3 className="text-lg font-semibold text-[#252525]">
                  {st.title}
                </h3>
                <p className="text-sm text-[#77736D] leading-relaxed">
                  {st.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Featured AI Outfit Recommendations */}
      <section className="bg-[#EEE9DF]/55 border-y border-[#E8E3DA] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77736D]">
                Featured AI Curations
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
                Editorial looks paired by algorithm
              </h2>
            </div>
            <Link
              to={user ? "/stylist" : "/auth"}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#252525] hover:text-[#77736D]"
            >
              Generate Your Own
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {FEATURED_LOOKS.map((look, idx) => (
              <motion.div
                key={look.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.07 }}
                className="rounded-3xl bg-white border border-[#E8E3DA] overflow-hidden soft-shadow group"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#EEE9DF]">
                  <img
                    src={look.image}
                    alt={look.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/92 text-[#252525] text-xs font-semibold">
                    {look.tag}
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-semibold text-[#252525]">
                      {look.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#77736D] leading-relaxed">
                    {look.note}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    {look.palette.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-[#252525]/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Fashion Inspiration Gallery (Editorial Split Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77736D]">
              Inspiration Moodboard
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
              Pinterest-level visual curation
            </h2>
          </div>
          <Link
            to={user ? "/moodboard" : "/auth"}
            className="px-5 py-2.5 rounded-full bg-white border border-[#E8E3DA] text-xs font-semibold hover:bg-[#C7B8E8]/35 transition-colors"
          >
            Open Moodboard
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:auto-rows-[210px]">
          {GALLERY_IMAGES.map((img) => (
            <div
              key={img.label}
              className={`relative rounded-3xl overflow-hidden border border-[#E8E3DA] bg-[#EEE9DF] group ${img.span}`}
            >
              <img
                src={img.src}
                alt={img.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span className="text-xs font-semibold text-white tracking-wide">
                  {img.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Feature Showcase Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-[2.4rem] bg-white border border-[#E8E3DA] p-8 sm:p-12 soft-shadow space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#77736D]">
              Complete Fashion-Tech Suite
            </p>
            <h2 className="font-editorial text-4xl font-semibold text-[#252525]">
              Everything inside your studio
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="p-5 rounded-2xl bg-[#F8F6F1] border border-[#E8E3DA] space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-[#252525]" />
                </div>
                <h3 className="text-base font-semibold text-[#252525]">
                  {f.title}
                </h3>
                <p className="text-xs text-[#77736D] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-[#E8E3DA] flex flex-wrap items-center justify-between gap-4">
            <p className="font-editorial text-2xl text-[#252525]">
              Ready to build your digital closet?
            </p>
            <div className="flex flex-wrap gap-3">
              {!user && (
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="px-6 py-3 rounded-full bg-[#C7B8E8]/55 hover:bg-[#C7B8E8]/80 text-[#252525] text-sm font-semibold transition-colors"
                >
                  Try Live Demo
                </button>
              )}
              <Link
                to={user ? "/dashboard" : "/auth"}
                className="px-7 py-3 rounded-full bg-[#252525] text-[#F8F6F1] text-sm font-medium hover:bg-[#3a3a3a] transition-colors flex items-center gap-2"
              >
                {user ? "Open Dashboard" : "Get Started Free"}
                <ArrowRight className="w-4 h-4 text-[#C7B8E8]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
