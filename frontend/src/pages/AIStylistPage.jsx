import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Briefcase,
  Cloud,
  CloudRain,
  CloudSun,
  Coffee,
  FileDown,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Luggage,
  PartyPopper,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Wand2,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { OutfitSkeletonGrid } from "../components/SkeletonCard";
import OutfitDetailModal from "../components/OutfitDetailModal";
import OutfitCard from "../components/OutfitCard";
import IndiaLocationPicker from "../components/IndiaLocationPicker";
import { exportCapsulePackingPdf } from "../utils/exportCapsulePdf";
import { COLOURS } from "../utils/constants";

const OCCASION_CARDS = [
  { name: "College", icon: GraduationCap, desc: "Effortless campus" },
  { name: "Party", icon: PartyPopper, desc: "Evening statement" },
  { name: "Casual", icon: Coffee, desc: "Relaxed everyday" },
  { name: "Formal", icon: Briefcase, desc: "Sharp tailoring" },
  { name: "Date", icon: HeartHandshake, desc: "Refined charm" },
  { name: "Travel", icon: Luggage, desc: "Comfort layers" },
];

const WEATHER_CARDS = [
  { name: "Sunny", icon: Sun, desc: "Light & airy" },
  { name: "Rainy", icon: CloudRain, desc: "Water-ready" },
  { name: "Cold", icon: Snowflake, desc: "Cozy layers" },
  { name: "Cloudy", icon: Cloud, desc: "Transitional" },
];

const STYLE_CARDS = [
  { name: "Minimal", desc: "Clean neutrals" },
  { name: "Streetwear", desc: "Relaxed urban" },
  { name: "Elegant", desc: "Luxe tailoring" },
  { name: "Casual", desc: "Easy staples" },
  { name: "Sporty", desc: "Active polish" },
];

export default function AIStylistPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [occasion, setOccasion] = useState("College");
  const [weather, setWeather] = useState("Sunny");
  const [style, setStyle] = useState(user?.style_preference || "Minimal");
  const [preferredColour, setPreferredColour] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState(
    !user?.default_city || user.default_city === "London" ? "Delhi" : user.default_city
  );
  const [useLiveWeather, setUseLiveWeather] = useState(true);

  const [mode, setMode] = useState("daily");
  const [tripDays, setTripDays] = useState(3);
  const [capsuleItems, setCapsuleItems] = useState([]);

  const [weatherInfo, setWeatherInfo] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [outfits, setOutfits] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [selectedOutfit, setSelectedOutfit] = useState(null);

  const loadWeather = async (targetCity) => {
    setLoadingWeather(true);
    try {
      const data = await api.getWeather(targetCity);
      setWeatherInfo(data);
      if (useLiveWeather && data.weather_category) {
        setWeather(data.weather_category);
      }
    } catch {
      // keep manual choice
    } finally {
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    loadWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (e, excludeIds = []) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      if (mode === "capsule") {
        const res = await api.generateCapsule({
          days: tripDays,
          occasions: [occasion, "Casual"],
          weather,
          style,
          city,
          use_live_weather: useLiveWeather,
        });
        setCapsuleItems(res.capsule_items || []);
        setOutfits(res.outfits || []);
        setStatusMessage(res.message || "");
        if (res.weather_context) setWeatherInfo(res.weather_context);
        showToast(res.message || "Trip capsule ready!", "success");
      } else {
        setCapsuleItems([]);
        const res = await api.generateOutfits({
          occasion,
          weather,
          style,
          preferred_colour: preferredColour || null,
          description: description.trim() || null,
          exclude_outfit_ids: excludeIds,
          city,
          use_live_weather: useLiveWeather,
          limit: 3,
        });
        setOutfits(res.outfits || []);
        setStatusMessage(res.message || "");
        if (res.weather_context) setWeatherInfo(res.weather_context);
        if ((res.outfits || []).length === 0) {
          showToast(res.message || "Add more pieces to generate outfits.", "info");
        } else {
          showToast(`Curated ${res.outfits.length} personalized looks!`, "success");
        }
      }
    } catch (err) {
      showToast(err.message || "Failed to generate outfits.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleTryAnother = (excludedOutfit) => {
    const excludeIds = outfits.map((o) => o.id);
    if (excludedOutfit && !excludeIds.includes(excludedOutfit.id)) {
      excludeIds.push(excludedOutfit.id);
    }
    handleGenerate(null, excludeIds);
  };

  const handleToggleFavourite = async (outfit) => {
    try {
      if (outfit.is_favourite) {
        await api.removeFavourite(outfit.id);
        showToast("Removed from favourites.", "info");
      } else {
        await api.saveFavourite(outfit.id);
        showToast("Saved outfit to favourites!", "success");
      }
      const nextFav = !outfit.is_favourite;
      setOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? { ...o, is_favourite: nextFav } : o))
      );
      if (selectedOutfit?.id === outfit.id) {
        setSelectedOutfit((prev) => ({ ...prev, is_favourite: nextFav }));
      }
    } catch (err) {
      showToast(err.message || "Could not update favourite.", "error");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C7B8E8]/40 text-xs font-semibold text-[#252525]">
            <Sparkles className="w-3.5 h-3.5" /> Personal Styling Engine
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
            Let AI Style Your Day.
          </h1>
          <p className="text-sm text-[#77736D]">
            Select your mood, occasion, and weather to receive three tailored
            looks from your actual wardrobe.
          </p>
        </div>

        <div className="inline-flex p-1.5 rounded-full bg-white border border-[#E8E3DA] soft-shadow self-start">
          <button
            type="button"
            onClick={() => {
              setMode("daily");
              setCapsuleItems([]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
              mode === "daily" ? "bg-[#252525] text-[#F8F6F1]" : "text-[#77736D]"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Daily Looks
          </button>
          <button
            type="button"
            onClick={() => setMode("capsule")}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
              mode === "capsule" ? "bg-[#252525] text-[#F8F6F1]" : "text-[#77736D]"
            }`}
          >
            <Luggage className="w-3.5 h-3.5" />
            Trip Capsule
          </button>
        </div>
      </div>

      {/* Interactive Selection Form */}
      <form
        onSubmit={(e) => handleGenerate(e)}
        className="rounded-3xl bg-white border border-[#E8E3DA] p-6 sm:p-7 soft-shadow space-y-7"
      >
        {/* 1. Occasion Visual Cards */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#77736D]">
            1. Select Occasion
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {OCCASION_CARDS.map((card) => {
              const active = occasion === card.name;
              return (
                <button
                  key={card.name}
                  type="button"
                  onClick={() => setOccasion(card.name)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    active
                      ? "bg-[#C7B8E8]/45 border-[#C7B8E8] text-[#252525] shadow-xs"
                      : "bg-[#F8F6F1] border-[#E8E3DA] text-[#77736D] hover:border-[#252525]/30"
                  }`}
                >
                  <card.icon className={`w-5 h-5 mb-2 ${active ? "text-[#252525]" : "text-[#77736D]"}`} />
                  <p className="text-sm font-semibold text-[#252525]">{card.name}</p>
                  <p className="text-[11px] text-[#77736D]">{card.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Weather Visual Cards + Live Sync */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#77736D]">
                2. Weather Condition
              </label>
              <div className="flex items-center gap-2 text-xs">
                <IndiaLocationPicker
                  value={city}
                  loading={loadingWeather}
                  onChange={(stateName) => {
                    setCity(stateName);
                    setUseLiveWeather(true);
                    loadWeather(stateName);
                  }}
                />
                {weatherInfo && (
                  <span className="text-[11px] text-[#77736D] inline-flex items-center gap-1">
                    <CloudSun className="w-3.5 h-3.5" />
                    {weatherInfo.temperature_c}°C · {weatherInfo.city}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {WEATHER_CARDS.map((card) => {
                const active = weather === card.name;
                return (
                  <button
                    key={card.name}
                    type="button"
                    onClick={() => {
                      setUseLiveWeather(false);
                      setWeather(card.name);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? "bg-[#252525] border-[#252525] text-[#F8F6F1]"
                        : "bg-[#F8F6F1] border-[#E8E3DA] text-[#252525] hover:border-[#252525]/30"
                    }`}
                  >
                    <card.icon className={`w-4 h-4 mb-1.5 ${active ? "text-[#C7B8E8]" : "text-[#77736D]"}`} />
                    <p className="text-xs font-semibold">{card.name}</p>
                    <p className={`text-[10px] ${active ? "text-[#F8F6F1]/70" : "text-[#77736D]"}`}>
                      {card.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Style Aesthetic */}
          <div className="lg:col-span-5 space-y-2.5">
            <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#77736D] block">
              3. Style Aesthetic
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLE_CARDS.map((card) => {
                const active = style === card.name;
                return (
                  <button
                    key={card.name}
                    type="button"
                    onClick={() => setStyle(card.name)}
                    className={`px-3.5 py-2 rounded-2xl border text-left transition-all ${
                      active
                        ? "bg-[#C7B8E8]/55 border-[#C7B8E8] text-[#252525]"
                        : "bg-[#F8F6F1] border-[#E8E3DA] text-[#77736D] hover:text-[#252525]"
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#252525]">{card.name}</p>
                    <p className="text-[10px] text-[#77736D]">{card.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Colour Preference & Optional Description */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-[#E8E3DA]">
          <div className="md:col-span-4">
            {mode === "capsule" ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#77736D] mb-1.5">
                  Trip Duration
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[2, 3, 4, 5, 7].map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => setTripDays(d)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        tripDays === d
                          ? "bg-[#252525] text-[#F8F6F1]"
                          : "bg-[#F8F6F1] border border-[#E8E3DA] text-[#77736D]"
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#77736D] mb-1.5">
                  Colour Preference
                </label>
                <select
                  value={preferredColour}
                  onChange={(e) => setPreferredColour(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
                >
                  <option value="">Any harmonious palette</option>
                  {COLOURS.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#77736D] mb-1.5">
              Optional Style Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='e.g. "cozy white shirt with neutral layers"'
              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm focus:outline-none focus:border-[#C7B8E8]"
            />
          </div>

          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={generating}
              className="w-full py-3 rounded-full bg-[#252525] text-[#F8F6F1] text-sm font-semibold hover:bg-[#3a3a3a] disabled:opacity-60 transition-all flex items-center justify-center gap-2 soft-shadow"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#C7B8E8]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#C7B8E8]" />
              )}
              {generating
                ? "Styling..."
                : mode === "capsule"
                ? `Pack ${tripDays}d Capsule`
                : "Generate Outfit"}
            </button>
          </div>
        </div>
      </form>

      {/* Capsule Packing Checklist */}
      {!generating && capsuleItems.length > 0 && (
        <div className="rounded-3xl bg-white border border-[#C7B8E8] p-6 soft-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
              Capsule Packing List ({capsuleItems.length} Essentials)
            </h2>
            <button
              type="button"
              onClick={() => {
                exportCapsulePackingPdf({
                  capsuleItems,
                  outfits,
                  tripDays,
                  city,
                  weather,
                  style,
                });
                showToast("Exported your Capsule Packing List as PDF!", "success");
              }}
              className="px-4 py-2 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold hover:bg-[#3a3a3a] transition-colors flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5 text-[#C7B8E8]" />
              Export Packing List (PDF)
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {capsuleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#F8F6F1] border border-[#E8E3DA] p-2 space-y-1.5"
              >
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white">
                  <img
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.clothing_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[11px] font-semibold truncate">{item.clothing_name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {generating ? (
        <OutfitSkeletonGrid count={3} />
      ) : outfits.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-3xl font-semibold text-[#252525]">
              Curated Recommendations ({outfits.length})
            </h2>
            {statusMessage && (
              <span className="text-xs text-[#77736D]">{statusMessage}</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {outfits.map((outfit, idx) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                index={idx}
                onSelect={(o) => setSelectedOutfit(o)}
                onToggleFavourite={handleToggleFavourite}
                onTryAnother={mode === "daily" ? handleTryAnother : undefined}
              />
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl bg-white border border-[#E8E3DA] p-12 text-center space-y-4 soft-shadow"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEE9DF] flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-[#252525]" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-editorial text-2xl font-semibold">
              {statusMessage ? "More Wardrobe Pieces Needed" : "Ready to style your day"}
            </h3>
            <p className="text-sm text-[#77736D]">
              {statusMessage ||
                'Pick your occasion, weather, and style above, then click "Generate Outfit" to see ranked recommendations from your real wardrobe.'}
            </p>
          </div>
          {statusMessage && (
            <Link
              to="/wardrobe"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold"
            >
              <Shirt className="w-4 h-4 text-[#C7B8E8]" />
              Go to My Wardrobe
            </Link>
          )}
        </motion.div>
      )}

      <OutfitDetailModal
        outfit={selectedOutfit}
        onClose={() => setSelectedOutfit(null)}
        onToggleFavourite={handleToggleFavourite}
        onOutfitUpdated={(updated) => {
          setSelectedOutfit(updated);
          setOutfits((prev) =>
            prev.map((o) => (o.id === updated.id ? updated : o))
          );
        }}
      />
    </div>
  );
}
