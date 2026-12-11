import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Camera,
  CloudSun,
  Palette,
  Shirt,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const FEATURES = [
  {
    icon: Camera,
    title: "AI Garment Recognition",
    desc: "Upload any clothing photo and our MobileNetV2 + OpenCV pipeline predicts category, style label, and dominant K-Means colours automatically.",
  },
  {
    icon: Wand2,
    title: "Personalized Outfit Engine",
    desc: "Combines colour harmony theory, occasion tags, and image embeddings to rank complete head-to-toe looks from your own closet.",
  },
  {
    icon: CloudSun,
    title: "Live Weather Layering",
    desc: "Adapts outfit suggestions to real-time temperature and rain conditions — recommending coats when cold and breathable fits when sunny.",
  },
  {
    icon: BarChart3,
    title: "Wardrobe Analytics",
    desc: "Discover your most-worn pieces, dominant colour palette, category balance, and favourite outfit combinations at a glance.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Digitize & AI-Tag",
    desc: "Snap or upload your tops, bottoms, dresses, outerwear, shoes, and accessories. Review and refine AI-detected colours and categories in seconds.",
  },
  {
    step: "02",
    title: "Select Mood & Weather",
    desc: "Pick your occasion (College, Party, Formal, Date, Travel), style aesthetic, and sync live weather for your city.",
  },
  {
    step: "03",
    title: "Wear, Save & Track",
    desc: "Explore ranked outfit combinations with explanations, save your favourites, and track wardrobe usage over time.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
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
              clothes, let computer vision catalog every piece, and get curated
              outfit recommendations tailored to weather, colour harmony, and
              every occasion.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to={user ? "/wardrobe" : "/auth"}
                className="px-7 py-3.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all flex items-center gap-2 soft-shadow"
              >
                Get Started
                <ArrowRight className="w-4 h-4 text-[#B9A7E8]" />
              </Link>
              <Link
                to={user ? "/stylist" : "/about"}
                className="px-6 py-3.5 rounded-full bg-white border border-[#242424]/12 text-[#242424] text-sm font-medium hover:border-[#B9A7E8] transition-all"
              >
                {user ? "Open AI Stylist" : "Explore the AI Engine"}
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-6 max-w-md border-t border-[#242424]/10">
              <div>
                <p className="font-editorial text-2xl font-semibold">MobileNetV2</p>
                <p className="text-xs text-[#242424]/55">Garment Vision</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold">CIELAB</p>
                <p className="text-xs text-[#242424]/55">K-Means Colours</p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold">Live Weather</p>
                <p className="text-xs text-[#242424]/55">Layering Engine</p>
              </div>
            </div>
          </motion.div>

          {/* Right Fashion-Tech Editorial Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[2.2rem] bg-gradient-to-br from-[#E6DFD3]/70 via-white to-[#B9A7E8]/25 p-6 sm:p-8 border border-[#242424]/8 soft-shadow-lg">
              {/* Top Bar of Editorial Preview */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B9A7E8]" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#242424]/60">
                    Today's AI Curation
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium">
                  96.4% Style Match
                </span>
              </div>

              {/* 3-piece Fashion Visual Grid */}
              <div className="grid grid-cols-3 gap-3.5 mb-5">
                {/* Piece 1: Shirt SVG */}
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
                    <p className="text-[10px] text-[#242424]/55">Ivory White</p>
                  </div>
                </div>

                {/* Piece 2: Tailored Trousers SVG */}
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

                {/* Piece 3: Trench / Blazer SVG */}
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
              <div className="rounded-2xl bg-white p-4 border border-[#242424]/8 space-y-2.5">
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
                  "Your crisp white oversized shirt pairs effortlessly with black
                  tailored jeans and a soft lavender cardigan — ideal for a
                  minimal college day in mild 18°C cloudy weather."
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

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
