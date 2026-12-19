import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Palette, Sparkles } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const HARMONY_STORIES = [
  {
    id: "lavender",
    name: "Soft Lavender",
    hex: "#C7B8E8",
    bgTint: "from-[#EFE8FA] via-[#F8F6F1] to-[#F4D8A8]/25",
    badgeBg: "bg-[#C7B8E8]/55",
    score: "98.2%",
    harmonyType: "Cool Pastel + Charcoal Anchor",
    headline: "Airy Lavender Knit & Tailored Charcoal",
    description:
      "Soft lavender brightens warm off-white bases and pairs effortlessly with charcoal denim and ivory sneakers for daytime polish.",
    pairings: [
      { role: "Base Top", piece: "Crisp Ivory Shirt", hex: "#F4F4F0" },
      { role: "Layer", piece: "Lavender Cardigan", hex: "#C7B8E8" },
      { role: "Bottom", piece: "Charcoal Trousers", hex: "#252525" },
      { role: "Accent", piece: "Champagne Watch", hex: "#F4D8A8" },
    ],
    image: "/editorial/look-minimal.jpg",
  },
  {
    id: "terracotta",
    name: "Terracotta Rose",
    hex: "#E08A73",
    bgTint: "from-[#FBECE7] via-[#F8F6F1] to-[#F4D8A8]/35",
    badgeBg: "bg-[#E08A73]/30",
    score: "97.4%",
    harmonyType: "Warm Earthy Analogous",
    headline: "Sunlit Terracotta & Warm Camel Linen",
    description:
      "Terracotta brings golden-hour warmth to muted beige and espresso leather accessories — ideal for sunny dates and weekend travel.",
    pairings: [
      { role: "Statement", piece: "Terracotta Blouse", hex: "#E08A73" },
      { role: "Outerwear", piece: "Beige Trench Coat", hex: "#D9CBB9" },
      { role: "Bottom", piece: "Cream Wide Pants", hex: "#EEE9DF" },
      { role: "Footwear", piece: "Espresso Loafers", hex: "#6E4A30" },
    ],
    image: "/editorial/look-elegant.jpg",
  },
  {
    id: "sage",
    name: "Botanical Sage",
    hex: "#7BA895",
    bgTint: "from-[#E6F1EC] via-[#F8F6F1] to-[#EEE9DF]",
    badgeBg: "bg-[#7BA895]/30",
    score: "96.9%",
    harmonyType: "Organic Tonal Balance",
    headline: "Botanical Sage Suiting & Crisp Cotton",
    description:
      "Muted sage green feels calm and architectural when balanced against optic white tees, olive outerwear, and brushed silver hardware.",
    pairings: [
      { role: "Outerwear", piece: "Sage Tailored Blazer", hex: "#7BA895" },
      { role: "Base Top", piece: "Optic White Tee", hex: "#FFFFFF" },
      { role: "Bottom", piece: "Sand Chino Trousers", hex: "#D9CBB9" },
      { role: "Footwear", piece: "White Sneakers", hex: "#F4F4F0" },
    ],
    image: "/editorial/hero-editorial.jpg",
  },
  {
    id: "champagne",
    name: "Champagne Gold",
    hex: "#F4D8A8",
    bgTint: "from-[#FDF5E6] via-[#F8F6F1] to-[#C7B8E8]/25",
    badgeBg: "bg-[#F4D8A8]/65",
    score: "98.6%",
    harmonyType: "Luminous Neutral Contrast",
    headline: "Champagne Satin & Midnight Navy",
    description:
      "Warm champagne silk glows beside deep midnight navy and pearl ivory, creating a high-contrast look for formal evenings.",
    pairings: [
      { role: "Dress/Top", piece: "Champagne Silk Top", hex: "#F4D8A8" },
      { role: "Bottom", piece: "Midnight Navy Trousers", hex: "#1C2A4A" },
      { role: "Layer", piece: "Ivory Wool Coat", hex: "#ECE5D6" },
      { role: "Bag", piece: "Camel Leather Tote", hex: "#C19A6B" },
    ],
    image: "/editorial/atelier-drape.jpg",
  },
];

export default function ColourHarmonyExplorer() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState("lavender");
  const current =
    HARMONY_STORIES.find((s) => s.id === activeId) || HARMONY_STORIES[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div
        className={`rounded-[2.5rem] bg-gradient-to-br ${current.bgTint} border border-[#E8E3DA] p-6 sm:p-10 lg:p-12 soft-shadow-lg transition-all duration-500`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Interactive Controls & Swatch Grid */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E8E3DA] text-xs font-semibold text-[#252525]">
                <Palette className="w-3.5 h-3.5 text-[#8A6FD6]" />
                Interactive CIELAB Colour Studio
              </div>
              <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#252525]">
                Explore Colour Stories
              </h2>
              <p className="text-sm text-[#77736D] max-w-xl leading-relaxed">
                Pick a hero shade below to see how STYLEMATE AI pairs accent
                tones with timeless neutrals from your digital closet.
              </p>
            </div>

            {/* Shade Selector Pills */}
            <div className="flex flex-wrap gap-2.5">
              {HARMONY_STORIES.map((story) => {
                const selected = story.id === activeId;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setActiveId(story.id)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs font-semibold border transition-all ${
                      selected
                        ? "bg-[#252525] text-[#F8F6F1] border-[#252525] shadow-md scale-[1.02]"
                        : "bg-white/90 text-[#252525] border-[#E8E3DA] hover:border-[#252525]/35"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: story.hex }}
                    />
                    {story.name}
                  </button>
                );
              })}
            </div>

            {/* Active Story Card */}
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl bg-white/92 backdrop-blur-sm border border-[#E8E3DA] p-6 space-y-5 soft-shadow"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold text-[#252525] ${current.badgeBg}`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {current.harmonyType}
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#252525] mt-2">
                    {current.headline}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-[#77736D] font-semibold">
                    Harmony Score
                  </p>
                  <p className="font-editorial text-3xl font-semibold text-[#252525]">
                    {current.score}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#77736D] leading-relaxed">
                {current.description}
              </p>

              {/* 4-Piece Swatch Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {current.pairings.map((p) => (
                  <div
                    key={p.piece}
                    className="rounded-2xl bg-[#F8F6F1] border border-[#E8E3DA] p-3 space-y-2"
                  >
                    <div
                      className="h-9 w-full rounded-xl border border-[#252525]/10"
                      style={{ backgroundColor: p.hex }}
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#77736D] font-semibold">
                        {p.role}
                      </p>
                      <p className="text-xs font-semibold text-[#252525] truncate">
                        {p.piece}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Link
                  to={user ? "/stylist" : "/auth"}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold hover:bg-[#3a3a3a] transition-colors"
                >
                  Style {current.name} in AI Stylist
                  <ArrowRight className="w-3.5 h-3.5 text-[#C7B8E8]" />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Editorial Photo Frame */}
          <div className="lg:col-span-5">
            <motion.div
              key={current.image}
              initial={{ opacity: 0.6, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="relative rounded-[2rem] overflow-hidden border-4 border-white soft-shadow-lg aspect-[3/4] bg-[#EEE9DF]"
            >
              <img
                src={current.image}
                alt={current.headline}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-semibold">
                    Featured Palette
                  </p>
                  <p className="font-editorial text-2xl font-medium">
                    {current.name}
                  </p>
                </div>
                <div className="flex -space-x-1.5">
                  {current.pairings.map((p) => (
                    <span
                      key={p.piece}
                      className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: p.hex }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
