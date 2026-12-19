import React from "react";
import { motion } from "framer-motion";
import { Edit3, Heart, Trash2 } from "lucide-react";
import { resolveAssetUrl } from "../services/api";

export default function ClothingCard({
  item,
  index = 0,
  onEdit,
  onDelete,
  onToggleFavourite,
  aspectClass = "aspect-[3/4]",
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.24) }}
      className="group relative rounded-3xl bg-white border border-[#E8E3DA] overflow-hidden soft-shadow hover:shadow-xl transition-all duration-300 break-inside-avoid mb-5"
    >
      {/* Image Frame */}
      <div
        onClick={() => onEdit && onEdit(item)}
        className={`relative ${aspectClass} bg-[#EEE9DF]/60 overflow-hidden cursor-pointer`}
      >
        <img
          src={resolveAssetUrl(item.image_url)}
          alt={item.clothing_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Category Pill */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[11px] font-semibold text-[#252525] border border-[#E8E3DA]">
          {item.category}
        </span>

        {/* Top-right Action Pills */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onToggleFavourite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavourite(item);
              }}
              className={`p-2 rounded-full backdrop-blur-sm border transition-all ${
                item.is_favourite
                  ? "bg-white text-rose-600 border-rose-200 shadow-sm"
                  : "bg-white/90 text-[#77736D] border-[#E8E3DA] hover:text-rose-600"
              }`}
              title="Toggle favourite"
              aria-label="Toggle favourite"
            >
              <Heart
                className={`w-3.5 h-3.5 ${item.is_favourite ? "fill-rose-600" : ""}`}
              />
            </button>
          )}
        </div>

        {/* Hover Editorial Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#252525]/85 via-[#252525]/45 to-transparent text-[#F8F6F1] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[#C7B8E8] font-semibold">
              {item.season} · {item.wear_count || 0} wears
            </p>
            <p className="text-xs font-medium truncate">{item.occasion}</p>
          </div>
          <div className="flex gap-1.5 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(item);
                }}
                className="p-2 rounded-full bg-white text-[#252525] hover:bg-[#C7B8E8] transition-colors"
                title="Edit garment"
                aria-label="Edit garment"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item);
                }}
                className="p-2 rounded-full bg-white text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete garment"
                aria-label="Delete garment"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-sm text-[#252525] truncate">
            {item.clothing_name}
          </h3>
        </div>
        <div className="flex items-center justify-between text-xs text-[#77736D]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#252525]">
            <span
              className="w-3 h-3 rounded-full border border-[#252525]/20"
              style={{ backgroundColor: item.colour_hex || "#252525" }}
            />
            {item.colour}
          </span>
          <span className="truncate max-w-[120px]">{item.clothing_type}</span>
        </div>
      </div>
    </motion.div>
  );
}
