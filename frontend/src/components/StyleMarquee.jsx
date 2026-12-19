import React from "react";

const MARQUEE_TAGS = [
  { label: "Soft Lavender Edit", dot: "#C7B8E8" },
  { label: "Terracotta Warmth", dot: "#E08A73" },
  { label: "Botanical Sage", dot: "#7BA895" },
  { label: "Champagne Gold", dot: "#F4D8A8" },
  { label: "CIELAB Colour Harmony", dot: "#8A6FD6" },
  { label: "7-Day Weather Layering", dot: "#3D8069" },
  { label: "OpenCV Studio Cutouts", dot: "#D96E5A" },
  { label: "Capsule Packing Mode", dot: "#252525" },
];

export default function StyleMarquee() {
  const repeated = [...MARQUEE_TAGS, ...MARQUEE_TAGS];

  return (
    <div className="relative overflow-hidden border-y border-[#E8E3DA] bg-gradient-to-r from-[#EEE9DF]/80 via-[#F8F6F1] to-[#C7B8E8]/25 py-3.5">
      <div className="animate-marquee flex items-center gap-8 px-4">
        {repeated.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 border border-[#E8E3DA] shrink-0 shadow-2xs"
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.dot }}
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#252525]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
