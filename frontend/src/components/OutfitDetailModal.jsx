import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  CloudSun,
  Heart,
  Palette,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { api } from "../services/api";
import { useToast } from "../hooks/useToast";

export default function OutfitDetailModal({ outfit, onClose, onToggleFavourite, onWorn }) {
  const { showToast } = useToast();
  const [wearing, setWearing] = useState(false);

  if (!outfit) return null;

  const suitableOccasions = Array.from(
    new Set(
      (outfit.items || [])
        .flatMap((it) => (it.occasion || "").split(",").map((s) => s.trim()))
        .filter(Boolean)
    )
  );
  if (!suitableOccasions.includes(outfit.occasion)) {
    suitableOccasions.unshift(outfit.occasion);
  }

  const handleWearToday = async () => {
    setWearing(true);
    try {
      const res = await api.wearOutfit(outfit.id);
      showToast(res.message || "Outfit logged for today!", "success");
      if (onWorn) onWorn(outfit.id);
    } catch (err) {
      showToast(err.message || "Could not log wear.", "error");
    } finally {
      setWearing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242424]/50 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          className="w-full max-w-4xl rounded-3xl bg-[#F8F7F4] border border-[#242424]/10 soft-shadow-lg overflow-hidden my-8"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-6 py-5 bg-white border-b border-[#242424]/8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#B9A7E8]/35 text-[#242424]">
                  {outfit.score}% Match
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E6DFD3]/70 text-[#242424]">
                  {outfit.style}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#242424]/6 text-[#242424]/80 flex items-center gap-1">
                  <CloudSun className="w-3 h-3" /> {outfit.weather}
                </span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#242424]">
                {outfit.outfit_name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#E6DFD3]/50 transition-colors"
              aria-label="Close outfit details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Selected Items Grid */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#242424]/55 mb-3">
                Selected Wardrobe Pieces ({outfit.items?.length || 0})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {(outfit.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#242424]/8 overflow-hidden soft-shadow"
                  >
                    <div className="aspect-[4/5] bg-[#F1EFEA] overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.clothing_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 space-y-1">
                      <p className="text-xs font-semibold text-[#242424] truncate">
                        {item.clothing_name}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#242424]/60">
                        <span>{item.category}</span>
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-[#242424]/15"
                            style={{ backgroundColor: item.colour_hex }}
                          />
                          {item.colour}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Why Recommended + Score Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-7 rounded-2xl bg-white border border-[#242424]/8 p-5 space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2 text-[#242424]">
                  <Sparkles className="w-4 h-4 text-[#7E66C4]" />
                  Why STYLEMATE AI Recommended This
                </h3>
                <p className="text-sm text-[#242424]/80 leading-relaxed">
                  {outfit.explanation}
                </p>

                <div className="pt-2 flex flex-wrap gap-4">
                  {/* Colour Palette */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#242424]/50 mb-1.5 flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5" /> Colour Combination
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(outfit.colour_palette || []).map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7F4] border border-[#242424]/10 text-xs"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#242424]/15"
                            style={{ backgroundColor: c.hex || "#242424" }}
                          />
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Suitable Occasions */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#242424]/50 mb-1.5 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" /> Suitable Occasions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {suitableOccasions.slice(0, 5).map((occ) => (
                        <span
                          key={occ}
                          className="px-2.5 py-1 rounded-full bg-[#B9A7E8]/25 text-[#242424] text-xs font-medium"
                        >
                          {occ}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Breakdown */}
              <div className="md:col-span-5 rounded-2xl bg-white border border-[#242424]/8 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#242424]">
                  Compatibility Breakdown
                </h3>
                {outfit.breakdown ? (
                  <div className="space-y-2.5">
                    {[
                      { label: "Colour Harmony", val: outfit.breakdown.colour_harmony },
                      { label: "Occasion Fit", val: outfit.breakdown.occasion_fit },
                      { label: "Weather Suitability", val: outfit.breakdown.weather_suitability },
                      { label: "Style & Visual Cohesion", val: outfit.breakdown.style_coherence },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#242424]/70">{row.label}</span>
                          <span className="font-semibold">{row.val}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#E6DFD3]/60 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7E66C4]"
                            style={{ width: `${Math.min(100, row.val)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#242424]/60">
                    Overall Style Score: <span className="font-semibold">{outfit.score}%</span>{" "}
                    matched across colour harmony, weather, and occasion tags.
                  </p>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#242424]/10">
              <button
                onClick={handleWearToday}
                disabled={wearing}
                className="px-5 py-2.5 rounded-full bg-[#E6DFD3]/80 hover:bg-[#E6DFD3] text-[#242424] text-sm font-medium transition-colors flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                {wearing ? "Logging..." : "Wear / Reuse Today"}
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onToggleFavourite(outfit)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                    outfit.is_favourite
                      ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                      : "bg-[#242424] text-[#F8F7F4] hover:bg-[#383838]"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      outfit.is_favourite ? "fill-rose-600 text-rose-600" : ""
                    }`}
                  />
                  {outfit.is_favourite ? "Saved in Favourites" : "Save to Favourites"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
