import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  CloudRain,
  CloudSun,
  MapPin,
  Plus,
  Snowflake,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import OutfitDetailModal from "../components/OutfitDetailModal";

export default function PlannerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [city, setCity] = useState(user?.default_city || "London");
  const [days, setDays] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pickingDate, setPickingDate] = useState(null);
  const [selectedOutfit, setSelectedOutfit] = useState(null);

  const loadPlanner = useCallback(
    async (targetCity) => {
      setLoading(true);
      try {
        const [plannerRes, outfitsRes] = await Promise.all([
          api.getPlanner(targetCity),
          api.listOutfits(),
        ]);
        setDays(plannerRes.days || []);
        setOutfits(outfitsRes.outfits || []);
      } catch (err) {
        showToast(err.message || "Failed to load weekly planner.", "error");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadPlanner(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssign = async (planDate, outfitId) => {
    try {
      const res = await api.assignPlan({ outfit_id: outfitId, plan_date: planDate });
      showToast(res.message || "Scheduled outfit!", "success");
      setPickingDate(null);
      loadPlanner(city);
    } catch (err) {
      showToast(err.message || "Could not schedule outfit.", "error");
    }
  };

  const handleClear = async (planDate) => {
    try {
      await api.removePlan(planDate);
      showToast("Cleared day schedule.", "info");
      loadPlanner(city);
    } catch (err) {
      showToast(err.message || "Could not clear schedule.", "error");
    }
  };

  const handleToggleFavourite = async (outfit) => {
    try {
      if (outfit.is_favourite) {
        await api.removeFavourite(outfit.id);
      } else {
        await api.saveFavourite(outfit.id);
      }
      loadPlanner(city);
      setSelectedOutfit((prev) =>
        prev ? { ...prev, is_favourite: !prev.is_favourite } : null
      );
    } catch (err) {
      showToast(err.message || "Could not update favourite.", "error");
    }
  };

  const getWeatherIcon = (cat) => {
    if (cat === "Rainy") return CloudRain;
    if (cat === "Cold") return Snowflake;
    if (cat === "Sunny") return Sun;
    return CloudSun;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-[2rem] studio-banner border border-[#242424]/8 p-6 sm:p-8 soft-shadow flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold mb-2">
            <Calendar className="w-3.5 h-3.5" /> 7-Day Forecast Synced
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
            Weekly Outfit Planner
          </h1>
          <p className="text-sm text-[#242424]/65 mt-1">
            Plan your upcoming week against real daily temperatures and weather
            conditions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white rounded-full border border-[#242424]/12 px-3.5 py-2 soft-shadow">
            <MapPin className="w-3.5 h-3.5 text-[#7E66C4] mr-1.5" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="text-xs bg-transparent focus:outline-none w-28"
            />
            <button
              type="button"
              onClick={() => loadPlanner(city)}
              className="text-xs font-semibold text-[#7E66C4] hover:text-[#242424] ml-1"
            >
              Sync Week
            </button>
          </div>

          <Link
            to="/stylist"
            className="px-4 py-2 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium hover:bg-[#383838]"
          >
            Generate Outfits
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-white border border-[#242424]/6" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {days.map((day, idx) => {
            const Icon = getWeatherIcon(day.weather_category);
            const plannedOutfit = day.planned?.outfit;

            return (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="rounded-3xl bg-white border border-[#242424]/8 p-5 soft-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Date & Weather Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#7E66C4]">
                        {idx === 0 ? "Today" : day.day_name}
                      </span>
                      <h2 className="font-editorial text-2xl font-semibold text-[#242424]">
                        {day.day_label}
                      </h2>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F8F7F4] text-xs font-medium">
                        <Icon className="w-3.5 h-3.5 text-[#7E66C4]" />
                        {day.temp_max_c}°/{day.temp_min_c}°
                      </span>
                      <p className="text-[11px] text-[#242424]/55 mt-1">
                        {day.condition}
                      </p>
                    </div>
                  </div>

                  {plannedOutfit ? (
                    <div
                      onClick={() => setSelectedOutfit(plannedOutfit)}
                      className="rounded-2xl bg-[#F8F7F4] p-3 space-y-2.5 cursor-pointer hover:bg-[#F1EFEA] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold truncate">
                          {plannedOutfit.outfit_name}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClear(day.date);
                          }}
                          className="p-1 rounded-full text-[#242424]/45 hover:text-rose-600"
                          title="Clear day"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(plannedOutfit.items || []).slice(0, 3).map((it) => (
                          <div
                            key={it.id}
                            className="aspect-[3/4] rounded-xl overflow-hidden bg-white"
                          >
                            <img
                              src={resolveAssetUrl(it.image_url)}
                              alt={it.clothing_name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[#242424]/15 p-5 text-center space-y-2">
                      <p className="text-xs text-[#242424]/55">
                        {day.layering_tip}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setPickingDate(pickingDate === day.date ? null : day.date)
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium hover:bg-[#383838]"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#B9A7E8]" />
                        Assign Look
                      </button>
                    </div>
                  )}

                  {pickingDate === day.date && (
                    <div className="rounded-2xl bg-[#F8F7F4] border border-[#B9A7E8]/50 p-3 space-y-2 max-h-48 overflow-y-auto">
                      <p className="text-[11px] font-semibold text-[#242424]/70">
                        Choose an outfit for {day.day_label}:
                      </p>
                      {outfits.length === 0 ? (
                        <Link
                          to="/stylist"
                          className="text-xs text-[#7E66C4] font-semibold block"
                        >
                          Generate outfits in AI Stylist first →
                        </Link>
                      ) : (
                        outfits.slice(0, 8).map((o) => (
                          <button
                            type="button"
                            key={o.id}
                            onClick={() => handleAssign(day.date, o.id)}
                            className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#B9A7E8]/25 text-xs flex items-center justify-between"
                          >
                            <span className="truncate font-medium">
                              {o.outfit_name}
                            </span>
                            <span className="text-[10px] font-semibold text-[#7E66C4] ml-2">
                              {o.score}%
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {plannedOutfit && (
                  <button
                    type="button"
                    onClick={() =>
                      setPickingDate(pickingDate === day.date ? null : day.date)
                    }
                    className="text-xs font-semibold text-[#7E66C4] hover:text-[#242424] flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {pickingDate === day.date ? "Close Picker" : "Change Look"}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      <OutfitDetailModal
        outfit={selectedOutfit}
        onClose={() => setSelectedOutfit(null)}
        onToggleFavourite={handleToggleFavourite}
        onOutfitUpdated={() => loadPlanner(city)}
      />
    </div>
  );
}
