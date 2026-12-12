import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  CloudSun,
  Heart,
  Lock,
  Palette,
  RefreshCw,
  Sparkles,
  Tag,
  Unlock,
  X,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";

function orderForEditorialCanvas(items) {
  const orderRank = {
    Outerwear: 1,
    Tops: 2,
    Dresses: 2,
    Bottoms: 3,
    Shoes: 4,
    Accessories: 5,
  };
  return [...items].sort(
    (a, b) => (orderRank[a.category] || 9) - (orderRank[b.category] || 9)
  );
}

export default function OutfitDetailModal({
  outfit,
  onClose,
  onToggleFavourite,
  onWorn,
  onOutfitUpdated,
}) {
  const { showToast } = useToast();
  const [wearing, setWearing] = useState(false);
  const [swappingId, setSwappingId] = useState(null);
  const [lockedIds, setLockedIds] = useState([]);
  const [planDate, setPlanDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduling, setScheduling] = useState(false);
  const [localOutfit, setLocalOutfit] = useState(outfit);

  useEffect(() => {
    setLocalOutfit(outfit);
    setLockedIds([]);
  }, [outfit]);

  if (!localOutfit) return null;

  const canvasItems = orderForEditorialCanvas(localOutfit.items || []);
  const suitableOccasions = Array.from(
    new Set(
      (localOutfit.items || [])
        .flatMap((it) => (it.occasion || "").split(",").map((s) => s.trim()))
        .filter(Boolean)
    )
  );
  if (!suitableOccasions.includes(localOutfit.occasion)) {
    suitableOccasions.unshift(localOutfit.occasion);
  }

  const handleWearToday = async () => {
    setWearing(true);
    try {
      const res = await api.wearOutfit(localOutfit.id);
      showToast(res.message || "Outfit logged for today!", "success");
      if (onWorn) onWorn(localOutfit.id);
    } catch (err) {
      showToast(err.message || "Could not log wear.", "error");
    } finally {
      setWearing(false);
    }
  };

  const toggleLock = (id) => {
    setLockedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSwapPiece = async (item) => {
    if (lockedIds.includes(item.id)) {
      showToast("Unlock this piece before swapping.", "info");
      return;
    }
    setSwappingId(item.id);
    try {
      const res = await api.swapOutfitItem(localOutfit.id, {
        replace_clothing_id: item.id,
      });
      setLocalOutfit(res.outfit);
      if (onOutfitUpdated) onOutfitUpdated(res.outfit);
      showToast(res.message || "Swapped piece successfully!", "success");
    } catch (err) {
      showToast(err.message || "No alternative piece available in this category.", "info");
    } finally {
      setSwappingId(null);
    }
  };

  const handleSchedule = async () => {
    setScheduling(true);
    try {
      const res = await api.assignPlan({
        outfit_id: localOutfit.id,
        plan_date: planDate,
      });
      showToast(res.message || "Scheduled to weekly planner!", "success");
    } catch (err) {
      showToast(err.message || "Could not schedule outfit.", "error");
    } finally {
      setScheduling(false);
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
                  {localOutfit.score}% Match
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E6DFD3]/70 text-[#242424]">
                  {localOutfit.style}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#242424]/6 text-[#242424]/80 flex items-center gap-1">
                  <CloudSun className="w-3 h-3" /> {localOutfit.weather}
                </span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#242424]">
                {localOutfit.outfit_name}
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
            {/* Magazine-Style Layered Flat-Lay Canvas */}
            <div className="rounded-3xl bg-gradient-to-br from-[#F1EFEA] via-white to-[#B9A7E8]/15 border border-[#242424]/8 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#242424]/55">
                  Editorial Flat-Lay Canvas · Lock or Swap Any Piece
                </h3>
                <span className="text-[11px] text-[#242424]/50">
                  {canvasItems.length} curated pieces
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
                {canvasItems.map((item, idx) => {
                  const isLocked = lockedIds.includes(item.id);
                  const isSwapping = swappingId === item.id;
                  const tiltClass =
                    idx % 2 === 0 ? "sm:-rotate-1" : "sm:rotate-1 sm:translate-y-1.5";
                  return (
                    <div
                      key={item.id}
                      className={`group relative rounded-2xl bg-white border border-[#242424]/8 overflow-hidden soft-shadow transition-all duration-300 hover:rotate-0 hover:translate-y-0 ${tiltClass}`}
                    >
                      <div className="relative aspect-[4/5] bg-[#F1EFEA] overflow-hidden">
                        <img
                          src={resolveAssetUrl(item.image_url)}
                          alt={item.clothing_name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-semibold">
                          {item.category}
                        </span>

                        {/* Lock & Swap Controls */}
                        <div className="absolute top-2 right-2 flex gap-1">
                          <button
                            type="button"
                            onClick={() => toggleLock(item.id)}
                            title={isLocked ? "Unlock piece" : "Lock piece"}
                            className={`p-1.5 rounded-full backdrop-blur-sm transition-colors ${
                              isLocked
                                ? "bg-[#242424] text-[#B9A7E8]"
                                : "bg-white/90 text-[#242424]/70 hover:text-[#242424]"
                            }`}
                          >
                            {isLocked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isSwapping}
                            onClick={() => handleSwapPiece(item)}
                            title="Swap this piece for another in your closet"
                            className="p-1.5 rounded-full bg-white/90 text-[#242424] hover:bg-[#B9A7E8] transition-colors disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${isSwapping ? "animate-spin" : ""}`}
                            />
                          </button>
                        </div>
                      </div>
                      <div className="p-3 space-y-1">
                        <p className="text-xs font-semibold text-[#242424] truncate">
                          {item.clothing_name}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-[#242424]/60">
                          <span>{item.clothing_type}</span>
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
                  );
                })}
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
                  {localOutfit.explanation}
                </p>

                <div className="pt-2 flex flex-wrap gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#242424]/50 mb-1.5 flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5" /> Colour Combination
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(localOutfit.colour_palette || []).map((c, idx) => (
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

              <div className="md:col-span-5 rounded-2xl bg-white border border-[#242424]/8 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#242424]">
                  Compatibility Breakdown
                </h3>
                {localOutfit.breakdown ? (
                  <div className="space-y-2.5">
                    {[
                      { label: "Colour Harmony", val: localOutfit.breakdown.colour_harmony },
                      { label: "Occasion Fit", val: localOutfit.breakdown.occasion_fit },
                      { label: "Weather Suitability", val: localOutfit.breakdown.weather_suitability },
                      { label: "Style & Visual Cohesion", val: localOutfit.breakdown.style_coherence },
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
                    Overall Style Score:{" "}
                    <span className="font-semibold">{localOutfit.score}%</span>{" "}
                    matched across colour harmony, weather, and occasion tags.
                  </p>
                )}
              </div>
            </div>

            {/* Footer Actions: Wear, Schedule to Planner, Favourite */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#242424]/10">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleWearToday}
                  disabled={wearing}
                  className="px-4 py-2.5 rounded-full bg-[#E6DFD3]/80 hover:bg-[#E6DFD3] text-[#242424] text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  {wearing ? "Logging..." : "Wear Today"}
                </button>

                <div className="flex items-center gap-1.5 bg-white border border-[#242424]/12 rounded-full pl-3 pr-1.5 py-1">
                  <input
                    type="date"
                    value={planDate}
                    onChange={(e) => setPlanDate(e.target.value)}
                    className="text-xs bg-transparent focus:outline-none"
                    aria-label="Select date for planner"
                  />
                  <button
                    type="button"
                    onClick={handleSchedule}
                    disabled={scheduling}
                    className="px-3 py-1.5 rounded-full bg-[#B9A7E8]/35 hover:bg-[#B9A7E8]/55 text-xs font-semibold flex items-center gap-1"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    {scheduling ? "..." : "Plan"}
                  </button>
                </div>
              </div>

              <button
                onClick={() => onToggleFavourite(localOutfit)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                  localOutfit.is_favourite
                    ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                    : "bg-[#242424] text-[#F8F7F4] hover:bg-[#383838]"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    localOutfit.is_favourite ? "fill-rose-600 text-rose-600" : ""
                  }`}
                />
                {localOutfit.is_favourite ? "Saved in Favourites" : "Save to Favourites"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
