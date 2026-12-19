import React from "react";
import { motion } from "framer-motion";
import { Heart, RefreshCw, Sparkles } from "lucide-react";
import { resolveAssetUrl } from "../services/api";

export default function OutfitCard({
  outfit,
  index = 0,
  onSelect,
  onToggleFavourite,
  onTryAnother,
  rankLabel,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={() => onSelect && onSelect(outfit)}
      className="rounded-3xl bg-white border border-[#E8E3DA] p-5 soft-shadow hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C7B8E8]/45 text-[#252525] text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                {rankLabel || `${outfit.score}% Match`}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EEE9DF] text-[#252525] text-[11px] font-medium">
                {outfit.occasion}
              </span>
            </div>
            <h3 className="font-editorial text-xl font-semibold text-[#252525] leading-snug truncate">
              {outfit.outfit_name}
            </h3>
          </div>

          {onToggleFavourite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavourite(outfit);
              }}
              className={`p-2 rounded-full border transition-colors shrink-0 ${
                outfit.is_favourite
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-[#F8F6F1] border-[#E8E3DA] text-[#77736D] hover:text-rose-600"
              }`}
              title="Save outfit"
              aria-label="Toggle favourite"
            >
              <Heart
                className={`w-4 h-4 ${outfit.is_favourite ? "fill-rose-600" : ""}`}
              />
            </button>
          )}
        </div>

        {/* Garment Collage */}
        <div className="grid grid-cols-3 gap-2">
          {(outfit.items || []).slice(0, 3).map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="aspect-[3/4] rounded-2xl bg-[#EEE9DF]/50 overflow-hidden border border-[#E8E3DA]">
                <img
                  src={resolveAssetUrl(item.image_url)}
                  alt={item.clothing_name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="text-[11px] font-medium text-[#252525] truncate">
                {item.clothing_name}
              </p>
            </div>
          ))}
        </div>

        {(outfit.items || []).length > 3 && (
          <p className="text-[11px] font-medium text-[#77736D]">
            +{outfit.items.length - 3} additional layered piece(s)
          </p>
        )}

        <p className="text-xs text-[#77736D] leading-relaxed line-clamp-3">
          {outfit.explanation}
        </p>
      </div>

      <div className="pt-3 border-t border-[#E8E3DA] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(outfit.colour_palette || []).map((c, cIdx) => (
            <span
              key={cIdx}
              title={c.name}
              className="w-4 h-4 rounded-full border border-[#252525]/15"
              style={{ backgroundColor: c.hex || "#252525" }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {onTryAnother && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTryAnother(outfit);
              }}
              className="px-2.5 py-1 rounded-full bg-[#F8F6F1] border border-[#E8E3DA] text-[11px] font-semibold text-[#252525] hover:bg-[#C7B8E8]/35 transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Try Another
            </button>
          )}
          <span className="text-xs font-semibold text-[#252525]">Details →</span>
        </div>
      </div>
    </motion.div>
  );
}
