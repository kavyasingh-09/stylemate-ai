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
  Sun,
  Wand2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import StyleMarquee from "../components/StyleMarquee";
import ColourHarmonyExplorer from "../components/ColourHarmonyExplorer";

const HERO_VIBES = {
  "Autumn Warmth": {
    tag: "Editorial Warmth · 97% Match",
    weather: "18°C · Golden Breeze",
    tip: "Camel blazer + espresso leather",
    image: "/editorial/look-elegant.jpg",
    insetImage: "/editorial/atelier-drape.jpg",
    swatches: ["#E08A73", "#D9CBB9", "#6E4A30", "#F8F6F1"],
    pillClass: "bg-[#E08A73]/25 border-[#E08A73]/50",
    glowClass: "from-[#E08A73]/30 via-[#F4D8A8]/25 to-[#C7B8E8]/30",
    pieceTitle: "Oatmeal Blazer",
    pieceSub: "Terracotta + Camel Edit",
  },
  "Sage Minimal": {
    tag: "Botanical Tailoring · 98% Match",
    weather: "21°C · Clear Daylight",
    tip: "Sage suiting + crisp white cotton",
    image: "/editorial/look-minimal.jpg",
    insetImage: "/editorial/look-wardrobe.jpg",
    swatches: ["#7BA895", "#F4F4F0", "#D9CBB9", "#252525"],
    pillClass: "bg-[#7BA895]/25 border-[#7BA895]/50",
    glowClass: "from-[#7BA895]/30 via-[#C7B8E8]/25 to-[#F4D8A8]/25",
    pieceTitle: "Sage Linen Blazer",
    pieceSub: "Botanical Capsule Edit",
  },
  "Lavender Atelier": {
    tag: "Rainy Chic · 96% Match",
    weather: "14°C · Light Mist",
    tip: "Belted olive trench + dark layers",
    image: "/editorial/hero-editorial.jpg",
    insetImage: "/editorial/look-minimal.jpg",
    swatches: ["#C7B8E8", "#687244", "#252525", "#EEE9DF"],
    pillClass: "bg-[#C7B8E8]/40 border-[#8A6FD6]/40",
    glowClass: "from-[#C7B8E8]/35 via-[#E08A73]/20 to-[#7BA895]/25",
    pieceTitle: "Olive Trench Coat",
    pieceSub: "Lavender + Olive Edit",
  },
  "Ivory Capsule": {
    tag: "Campus Minimal · 97% Match",
    weather: "23°C · Sunny Morning",
    tip: "Relaxed cream linen + canvas tote",
    image: "/editorial/look-wardrobe.jpg",
    insetImage: "/editorial/look-elegant.jpg",
    swatches: ["#F4D8A8", "#EEE9DF", "#252525", "#C7B8E8"],
    pillClass: "bg-[#F4D8A8]/50 border-[#D9CBB9]",
    glowClass: "from-[#F4D8A8]/35 via-[#C7B8E8]/25 to-[#E08A73]/20",
    pieceTitle: "Ivory Drape Top",
    pieceSub: "Champagne Neutral Edit",
  },
};

const STEPS = [
  {
    num: "01",
    title: "Digitize & Studio Cutout",
    desc: "Upload photos of your real garments. OpenCV GrabCut isolates each piece while MobileNetV2 and K-Means tag category and dominant shades.",
    image: "/editorial/look-wardrobe.jpg",
    tint: "bg-gradient-to-b from-[#FDF6EA] to-white border-[#F4D8A8]/70",
    badge: "bg-[#F4D8A8]/65 text-[#252525]",
  },
  {
    num: "02",
    title: "AI Colour & Weather Pairing",
    desc: "Our recommendation engine scores occasion fit, CIELAB colour harmony, and live forecast layering rules across your entire closet.",
    image: "/editorial/look-minimal.jpg",
    tint: "bg-gradient-to-b from-[#F1ECF9] to-white border-[#C7B8E8]/70",
    badge: "bg-[#C7B8E8]/60 text-[#252525]",
  },
  {
    num: "03",
    title: "Compose, Plan & Track",
    desc: "Refine looks in the Mix & Match studio, schedule outfits on your 7-day planner, pin moodboards, and close wardrobe gaps.",
    image: "/editorial/look-elegant.jpg",
    tint: "bg-gradient-to-b from-[#EBF4F0] to-white border-[#7BA895]/55",
    badge: "bg-[#7BA895]/35 text-[#252525]",
  },
];

const FEATURED_LOOKS = [
  {
    title: "Botanical Sage & Optic White",
    tag: "Formal · 98% Match",
    accent: "bg-[#7BA895]/25 text-[#252525]",
    palette: ["#7BA895", "#F4F4F0", "#D9CBB9", "#252525"],
    image: "/editorial/look-minimal.jpg",
    note: "Tailored sage suiting softened with cream cotton basics.",
  },
  {
    title: "Terracotta & Oatmeal Blazer",
    tag: "College & Work · 97% Match",
    accent: "bg-[#E08A73]/25 text-[#252525]",
    palette: ["#E08A73", "#D9CBB9", "#6E4A30", "#F8F6F1"],
    image: "/editorial/look-elegant.jpg",
    note: "Warm oatmeal layering anchored with espresso leather accessories.",
  },
  {
    title: "Olive Trench & Lavender Contrast",
    tag: "Rainy Chic · 96% Match",
    accent: "bg-[#C7B8E8]/45 text-[#252525]",
    palette: ["#687244", "#C7B8E8", "#252525", "#EEE9DF"],
    image: "/editorial/hero-editorial.jpg",
    note: "Weather-ready belted trench styled with sleek monochrome layers.",
  },
];

const GALLERY_IMAGES = [
  { src: "/editorial/look-elegant.jpg", label: "Warm Tailored Capsule", tag: "#D9CBB9", span: "md:row-span-2" },
  { src: "/editorial/look-minimal.jpg", label: "Botanical Sage Suiting", tag: "#7BA895", span: "" },
  { src: "/editorial/atelier-drape.jpg", label: "Sculpted Ivory Drape", tag: "#F4D8A8", span: "md:row-span-2" },
  { src: "/editorial/look-wardrobe.jpg", label: "Sunlit Linen Minimal", tag: "#C7B8E8", span: "" },
];

const FEATURES = [
  {
    icon: Camera,
    title: "AI Garment Recognition",
    desc: "MobileNetV2 classification with OpenCV GrabCut studio cutouts and editable palettes.",
    bg: "bg-[#F3EEFB]",
    iconBg: "bg-[#C7B8E8]/60",
  },
  {
    icon: Wand2,
    title: "Personal AI Stylist",
    desc: "Multi-factor scoring across occasion, weather, style aesthetic, and image embeddings.",
    bg: "bg-[#FDF0EC]",
    iconBg: "bg-[#E08A73]/35",
  },
  {
    icon: Layers,
    title: "Mix & Match Studio",
    desc: "Compose custom outfits across Tops, Bottoms, Shoes & Accessories with live scoring.",
    bg: "bg-[#EDF5F1]",
    iconBg: "bg-[#7BA895]/35",
  },
  {
    icon: Calendar,
    title: "7-Day Outfit Planner",
    desc: "Schedule your week synced to real-time temperature and rain forecasts.",
    bg: "bg-[#FCF6EA]",
    iconBg: "bg-[#F4D8A8]/70",
  },
  {
    icon: Palette,
    title: "Style Moodboard",
    desc: "Pinterest-inspired masonry gallery with saved palettes, collections, and notes.",
    bg: "bg-[#F3EEFB]",
    iconBg: "bg-[#C7B8E8]/60",
  },
  {
    icon: BarChart3,
    title: "Closet Analytics & Gaps",
    desc: "Track category balance, most-worn items, and high-impact wardrobe essentials.",
    bg: "bg-[#EDF5F1]",
    iconBg: "bg-[#7BA895]/35",
  },
];

const STATS = [
  { value: "21", label: "CIELAB Fashion Shades", dot: "#C7B8E8" },
  { value: "1280", label: "Visual Embedding Dims", dot: "#E08A73" },
  { value: "7-Day", label: "Live Weather Sync", dot: "#7BA895" },
  { value: "6", label: "Occasion Profiles", dot: "#F4D8A8" },
];

export default function LandingPage() {
  const { user, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [vibe, setVibe] = useState("Autumn Warmth");
  const [demoLoading, setDemoLoading] = useState(false);

  const active = HERO_VIBES[vibe];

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
      {/* 1. Vibrant Multi-Tone Editorial Hero */}
      <section className="relative atelier-grid border-b border-[#E8E3DA] overflow-hidden">
        {/* Ambient Colour Washes */}
        <div
          className={`absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-gradient-to-br ${active.glowClass} blur-3xl pointer-events-none transition-all duration-700`}
        />
        <div className="absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-[#C7B8E8]/25 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-[#E8E3DA] text-xs font-semibold text-[#252525] soft-shadow">
                <span className="flex -space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C7B8E8]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E08A73]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7BA895]" />
                </span>
                <span>Editorial Colour & AI Wardrobe Atelier</span>
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.55rem] font-semibold tracking-tight text-[#252525] leading-[1.02]">
                Less Time Deciding.{" "}
                <span className="italic font-semibold gradient-text-editorial block sm:inline">
                  More Time Styling.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#77736D] max-w-lg leading-relaxed">
                Your wardrobe, reimagined with the power of AI. Turn closet
                photos into clean studio cutouts, explore colour harmony, and
                step out dressed for every forecast.
              </p>

              {/* Interactive Vibe Colour Switcher */}
              <div className="space-y-2.5 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
                  Switch Editorial Colour Vibe
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(HERO_VIBES).map(([name, cfg]) => {
                    const selected = vibe === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setVibe(name)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                          selected
                            ? "bg-[#252525] text-[#F8F6F1] border-[#252525] shadow-sm"
                            : "bg-white/90 border-[#E8E3DA] text-[#252525] hover:border-[#252525]/35"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: cfg.swatches[0] }}
                        />
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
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
                  className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#C7B8E8]/70 via-[#E08A73]/30 to-[#F4D8A8]/65 hover:brightness-95 border border-[#C7B8E8] text-[#252525] text-sm font-semibold transition-all flex items-center gap-2 soft-shadow"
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
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A6FD6] hover:text-[#252525] underline underline-offset-4 transition-colors"
                >
                  {demoLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Try Instant 1-Click Live Demo Wardrobe →
                </button>
              )}
            </motion.div>

            {/* Right Layered Photography & Floating Colour Cards */}
            <motion.div
              key={vibe}
              initial={{ opacity: 0.7, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Main Portrait Frame */}
                <div className="relative rounded-[2.4rem] overflow-hidden border-4 border-white soft-shadow-lg aspect-[4/5] bg-[#EEE9DF]">
                  <img
                    src={active.image}
                    alt={vibe}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/55 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
                    <div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold text-[#252525] bg-white/92 mb-2`}
                      >
                        {active.tag}
                      </span>
                      <p className="font-editorial text-2xl sm:text-3xl font-medium">
                        {vibe}
                      </p>
                    </div>
                    <div className="flex -space-x-1.5 pb-1">
                      {active.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating Weather Card (Top Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.15 }}
                  className="hidden sm:flex items-center gap-3 absolute top-7 -left-8 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8E3DA] p-3.5 soft-shadow-lg"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F4D8A8] to-[#E08A73] text-[#252525] flex items-center justify-center shrink-0">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#252525]">
                      {active.weather}
                    </p>
                    <p className="text-[11px] text-[#77736D]">{active.tip}</p>
                  </div>
                </motion.div>

                {/* Floating Secondary Inset Photo Card (Bottom Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.25 }}
                  className="hidden sm:block absolute -bottom-6 -right-4 w-52 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8E3DA] p-3 soft-shadow-lg space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${active.pillClass}`}
                    >
                      AI Detected
                    </span>
                    <CloudSun className="w-3.5 h-3.5 text-[#77736D]" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={active.insetImage}
                      alt={active.pieceTitle}
                      className="w-12 h-14 rounded-xl object-cover border border-[#E8E3DA]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#252525] truncate">
                        {active.pieceTitle}
                      </p>
                      <p className="text-[10px] text-[#77736D] truncate">
                        {active.pieceSub}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Animated Fashion Marquee */}
      <StyleMarquee />

      {/* 3. Colour-Accented Stats Strip */}
      <section className="bg-white border-b border-[#E8E3DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center space-y-1.5">
              <span
                className="inline-block w-8 h-1 rounded-full"
                style={{ backgroundColor: s.dot }}
              />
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

      {/* 4. Interactive CIELAB Colour Stories Explorer */}
      <ColourHarmonyExplorer />

      {/* 5. How STYLEMATE AI Works (Colour-Tinted Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6FD6]">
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
              className={`rounded-3xl border overflow-hidden soft-shadow group ${st.tint}`}
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EEE9DF]">
                <img
                  src={st.image}
                  alt={st.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-2.5">
                <span
                  className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold ${st.badge}`}
                >
                  Step {st.num}
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[#252525]">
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

      {/* 6. Featured AI Outfit Curations */}
      <section className="bg-gradient-to-b from-[#EEE9DF]/70 via-[#F8F6F1] to-[#EFE8FA]/45 border-y border-[#E8E3DA] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D96E5A]">
                Featured AI Curations
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
                Editorial looks paired by algorithm
              </h2>
            </div>
            <Link
              to={user ? "/stylist" : "/auth"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#E8E3DA] text-xs font-semibold text-[#252525] hover:bg-[#C7B8E8]/35 transition-colors"
            >
              Generate Your Own
              <ArrowRight className="w-3.5 h-3.5" />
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
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 rounded-full backdrop-blur-md bg-white/90 text-xs font-semibold text-[#252525]`}
                  >
                    {look.tag}
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="font-editorial text-xl font-semibold text-[#252525]">
                    {look.title}
                  </h3>
                  <p className="text-xs text-[#77736D] leading-relaxed">
                    {look.note}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      {look.palette.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-[#252525]/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${look.accent}`}>
                      Harmonized
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Fashion Inspiration Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3D8069]">
              Inspiration Moodboard
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
              Pinterest-level visual curation
            </h2>
          </div>
          <Link
            to={user ? "/moodboard" : "/auth"}
            className="px-5 py-2.5 rounded-full bg-[#C7B8E8]/45 border border-[#C7B8E8] text-xs font-semibold hover:bg-[#C7B8E8]/70 transition-colors"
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
              <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                <span className="text-xs font-semibold text-white tracking-wide">
                  {img.label}
                </span>
                <span
                  className="w-4 h-4 rounded-full border border-white"
                  style={{ backgroundColor: img.tag }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Multi-Colour Feature Showcase Suite */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-[2.4rem] bg-white border border-[#E8E3DA] p-8 sm:p-12 soft-shadow space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6FD6]">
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
                className={`p-5 rounded-3xl border border-[#E8E3DA] space-y-3 ${f.bg} hover:-translate-y-1 transition-transform duration-300`}
              >
                <div className={`w-11 h-11 rounded-2xl ${f.iconBg} flex items-center justify-center`}>
                  <f.icon className="w-5 h-5 text-[#252525]" />
                </div>
                <h3 className="text-base font-semibold text-[#252525]">
                  {f.title}
                </h3>
                <p className="text-xs text-[#77736D] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-[#252525] text-[#F8F6F1] p-7 sm:p-8 flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-gradient-to-br from-[#C7B8E8]/35 to-[#E08A73]/30 blur-2xl pointer-events-none" />
            <div className="space-y-1 relative">
              <p className="font-editorial text-2xl sm:text-3xl">
                Ready to transform your daily wardrobe?
              </p>
              <p className="text-xs text-[#F8F6F1]/70">
                Upload your clothes or explore our pre-seeded studio in 1 click.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 relative">
              {!user && (
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className="px-6 py-3 rounded-full bg-[#C7B8E8] hover:bg-[#d5c9ee] text-[#252525] text-sm font-semibold transition-colors"
                >
                  Try Live Demo
                </button>
              )}
              <Link
                to={user ? "/dashboard" : "/auth"}
                className="px-7 py-3 rounded-full bg-white text-[#252525] text-sm font-semibold hover:bg-[#EEE9DF] transition-colors flex items-center gap-2"
              >
                {user ? "Open Dashboard" : "Get Started Free"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
