import React from "react";

export function WardrobeSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl bg-white border border-[#242424]/6 overflow-hidden soft-shadow animate-pulse"
        >
          <div className="aspect-[4/5] bg-[#E6DFD3]/45" />
          <div className="p-4 space-y-3">
            <div className="h-4 w-3/4 rounded-full bg-[#E6DFD3]/70" />
            <div className="flex gap-2">
              <div className="h-5 w-16 rounded-full bg-[#E6DFD3]/55" />
              <div className="h-5 w-20 rounded-full bg-[#B9A7E8]/25" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OutfitSkeletonGrid({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl bg-white border border-[#242424]/6 p-5 space-y-4 soft-shadow animate-pulse"
        >
          <div className="flex justify-between items-center">
            <div className="h-5 w-2/3 rounded-full bg-[#E6DFD3]/70" />
            <div className="h-6 w-14 rounded-full bg-[#B9A7E8]/30" />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((c) => (
              <div key={c} className="aspect-[3/4] rounded-2xl bg-[#E6DFD3]/45" />
            ))}
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded-full bg-[#E6DFD3]/60" />
            <div className="h-3.5 w-4/5 rounded-full bg-[#E6DFD3]/50" />
          </div>
        </div>
      ))}
    </div>
  );
}
