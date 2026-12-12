import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CloudRain,
  CloudSun,
  Heart,
  Loader2,
  Luggage,
  MapPin,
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
import {
  COLOURS,
  STYLE_OPTIONS,
  STYLIST_OCCASIONS,
  WEATHER_OPTIONS,
} from "../utils/constants";

export default function AIStylistPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [occasion, setOccasion] = useState("College");
  const [weather, setWeather] = useState("Sunny");
  const [style, setStyle] = useState(user?.style_preference || "Minimal");
  const [preferredColour, setPreferredColour] = useState("");
  const [city, setCity] = useState(user?.default_city || "London");
  const [useLiveWeather, setUseLiveWeather] = useState(true);

  const [weatherInfo, setWeatherInfo] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [outfits, setOutfits] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [selectedOutfit, setSelectedOutfit] = useState(null);

  const [mode, setMode] = useState("daily"); // "daily" | "capsule"
  const [tripDays, setTripDays] = useState(3);
  const [capsuleItems, setCapsuleItems] = useState([]);

  const loadWeather = async (targetCity) => {
    setLoadingWeather(true);
    try {
      const data = await api.getWeather(targetCity);
      setWeatherInfo(data);
      if (useLiveWeather && data.weather_category) {
        setWeather(data.weather_category);
      }
    } catch {
      // Keep manual weather selectable
    } finally {
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    loadWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (e) => {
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
        if (res.weather_context) {
          setWeatherInfo(res.weather_context);
        }
        if ((res.outfits || []).length === 0) {
          showToast(res.message || "Add more pieces to build a capsule.", "info");
        } else {
          showToast(res.message || "Trip capsule ready!", "success");
        }
      } else {
        setCapsuleItems([]);
        const res = await api.generateOutfits({
          occasion,
          weather,
          style,
          preferred_colour: preferredColour || null,
          city,
          use_live_weather: useLiveWeather,
          limit: 6,
        });
        setOutfits(res.outfits || []);
        setStatusMessage(res.message || "");
        if (res.weather_context) {
          setWeatherInfo(res.weather_context);
        }
        if ((res.outfits || []).length === 0) {
          showToast(res.message || "Add more pieces to generate outfits.", "info");
        } else {
          showToast(`Curated ${res.outfits.length} personalized outfits!`, "success");
        }
      }
    } catch (err) {
      showToast(err.message || "Failed to generate outfits.", "error");
    } finally {
      setGenerating(false);
    }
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

  const WeatherIcon =
    weather === "Rainy"
      ? CloudRain
      : weather === "Cold"
      ? Snowflake
      : weather === "Sunny"
      ? Sun
      : CloudSun;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-[2rem] studio-banner border border-[#242424]/8 p-6 sm:p-8 soft-shadow flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Multi-Factor AI Stylist
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
            AI Outfit Generator
          </h1>
          <p className="text-sm text-[#242424]/65 mt-1">
            Select your occasion, weather, and aesthetic to rank tailored looks
            from your own wardrobe.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex p-1.5 rounded-full bg-white border border-[#242424]/10 soft-shadow self-start">
          <button
            type="button"
            onClick={() => {
              setMode("daily");
              setCapsuleItems([]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === "daily"
                ? "bg-[#242424] text-[#F8F7F4]"
                : "text-[#242424]/65 hover:text-[#242424]"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Daily Outfits
          </button>
          <button
            type="button"
            onClick={() => setMode("capsule")}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === "capsule"
                ? "bg-[#242424] text-[#F8F7F4]"
                : "text-[#242424]/65 hover:text-[#242424]"
            }`}
          >
            <Luggage className="w-3.5 h-3.5" />
            Trip Capsule Mode
          </button>
        </div>
      </div>

      {/* Live Weather Strip */}
      <div className="rounded-3xl bg-gradient-to-r from-white via-[#F1EFEA] to-[#B9A7E8]/20 border border-[#242424]/10 p-5 soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#242424] text-[#B9A7E8] flex items-center justify-center shrink-0">
            <WeatherIcon className="w-6 h-6" />
          </div>
          <div>
            {weatherInfo ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-base text-[#242424]">
                    {weatherInfo.city}
                    {weatherInfo.country ? `, ${weatherInfo.country}` : ""} ·{" "}
                    {weatherInfo.temperature_c}°C
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-[#242424]/10">
                    {weatherInfo.condition}
                  </span>
                </div>
                <p className="text-xs text-[#242424]/70 mt-1">
                  {weatherInfo.guidance}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#242424]/70">
                Fetching live atmospheric data...
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-white rounded-full border border-[#242424]/12 px-3 py-1.5">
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
              onClick={() => loadWeather(city)}
              disabled={loadingWeather}
              className="text-xs font-semibold text-[#7E66C4] hover:text-[#242424] ml-1"
            >
              {loadingWeather ? "..." : "Sync"}
            </button>
          </div>

          <label className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#242424]/10 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={useLiveWeather}
              onChange={(e) => {
                const checked = e.target.checked;
                setUseLiveWeather(checked);
                if (checked && weatherInfo?.weather_category) {
                  setWeather(weatherInfo.weather_category);
                }
              }}
              className="accent-[#7E66C4]"
            />
            Auto-sync Weather
          </label>
        </div>
      </div>

      {/* Controls Form */}
      <form
        onSubmit={handleGenerate}
        className="rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Occasion */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
              Occasion
            </label>
            <div className="flex flex-wrap gap-1.5">
              {STYLIST_OCCASIONS.map((occ) => (
                <button
                  type="button"
                  key={occ}
                  onClick={() => setOccasion(occ)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    occasion === occ
                      ? "bg-[#242424] text-[#F8F7F4]"
                      : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
              Weather Condition
            </label>
            <div className="flex flex-wrap gap-1.5">
              {WEATHER_OPTIONS.map((w) => (
                <button
                  type="button"
                  key={w}
                  onClick={() => {
                    setUseLiveWeather(false);
                    setWeather(w);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    weather === w
                      ? "bg-[#242424] text-[#F8F7F4]"
                      : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
              Style Aesthetic
            </label>
            <div className="flex flex-wrap gap-1.5">
              {STYLE_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    style === s
                      ? "bg-[#B9A7E8] text-[#242424] font-semibold"
                      : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Colour OR Trip Days */}
          {mode === "capsule" ? (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
                Trip Duration (Days)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[2, 3, 4, 5, 7].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setTripDays(d)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      tripDays === d
                        ? "bg-[#242424] text-[#F8F7F4]"
                        : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
                    }`}
                  >
                    {d} Days
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
                Preferred Colour (Optional)
              </label>
              <select
                value={preferredColour}
                onChange={(e) => setPreferredColour(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 text-sm"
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

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#242424]/8">
          <p className="text-xs text-[#242424]/60">
            {weatherInfo?.layering_tip ||
              "Ranks combinations using colour harmony, occasion tags, weather rules & image embeddings."}
          </p>
          <button
            type="submit"
            disabled={generating}
            className="px-7 py-3 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] disabled:opacity-60 transition-all flex items-center gap-2 soft-shadow"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#B9A7E8]" />
            ) : (
              <Wand2 className="w-4 h-4 text-[#B9A7E8]" />
            )}
            {generating
              ? mode === "capsule"
                ? "Packing Capsule..."
                : "Styling Your Outfits..."
              : mode === "capsule"
              ? `Pack ${tripDays}-Day Capsule`
              : "Generate AI Outfits"}
          </button>
        </div>
      </form>

      {/* Capsule Packing Checklist */}
      {!generating && capsuleItems.length > 0 && (
        <div className="rounded-3xl bg-white border border-[#B9A7E8]/50 p-6 soft-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#B9A7E8]/30 flex items-center justify-center">
                <Luggage className="w-4 h-4 text-[#242424]" />
              </div>
              <div>
                <h2 className="font-semibold text-base text-[#242424]">
                  Capsule Packing List ({capsuleItems.length} Pieces)
                </h2>
                <p className="text-xs text-[#242424]/60">
                  Compact mix-and-match essentials selected for your {tripDays}-day trip
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {capsuleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#F8F7F4] border border-[#242424]/6 p-2 space-y-1.5"
              >
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white">
                  <img
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.clothing_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[11px] font-semibold truncate">{item.clothing_name}</p>
                <p className="text-[10px] text-[#242424]/55 truncate">{item.category}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {generating ? (
        <OutfitSkeletonGrid count={3} />
      ) : outfits.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-[#242424]">
              Recommended Looks ({outfits.length})
            </h2>
            {statusMessage && (
              <span className="text-xs text-[#242424]/55">{statusMessage}</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {outfits.map((outfit, idx) => (
              <motion.div
                key={outfit.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                onClick={() => setSelectedOutfit(outfit)}
                className="rounded-3xl bg-white border border-[#242424]/8 p-5 soft-shadow hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  {/* Top Meta */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7E66C4]">
                        Look #{idx + 1} · {outfit.score}% Match
                      </span>
                      <h3 className="font-semibold text-base text-[#242424] leading-snug">
                        {outfit.outfit_name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavourite(outfit);
                      }}
                      className={`p-2 rounded-full border transition-colors ${
                        outfit.is_favourite
                          ? "bg-rose-50 border-rose-200 text-rose-600"
                          : "bg-[#F8F7F4] border-[#242424]/10 text-[#242424]/60 hover:text-rose-600"
                      }`}
                      title="Save to favourites"
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          outfit.is_favourite ? "fill-rose-600" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Item Thumbnails */}
                  <div className="grid grid-cols-3 gap-2">
                    {(outfit.items || []).slice(0, 3).map((item) => (
                      <div key={item.id} className="space-y-1">
                        <div className="aspect-[3/4] rounded-2xl bg-[#F1EFEA] overflow-hidden border border-[#242424]/6">
                          <img
                            src={resolveAssetUrl(item.image_url)}
                            alt={item.clothing_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-[11px] font-medium truncate">
                          {item.clothing_name}
                        </p>
                      </div>
                    ))}
                  </div>
                  {(outfit.items || []).length > 3 && (
                    <p className="text-[11px] font-medium text-[#7E66C4]">
                      +{outfit.items.length - 3} layered piece(s) included — click to inspect
                    </p>
                  )}

                  {/* Explanation */}
                  <p className="text-xs text-[#242424]/70 leading-relaxed line-clamp-3">
                    {outfit.explanation}
                  </p>
                </div>

                {/* Bottom Palette & Action */}
                <div className="pt-3 border-t border-[#242424]/8 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {(outfit.colour_palette || []).map((c, cIdx) => (
                      <span
                        key={cIdx}
                        title={c.name}
                        className="w-4 h-4 rounded-full border border-[#242424]/15"
                        style={{ backgroundColor: c.hex || "#242424" }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-[#242424] hover:text-[#7E66C4]">
                    View Details →
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#242424]/8 p-10 text-center space-y-4 soft-shadow">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#B9A7E8]/25 flex items-center justify-center">
            <Wand2 className="w-7 h-7 text-[#242424]" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-editorial text-2xl font-semibold">
              {statusMessage ? "More Wardrobe Pieces Needed" : "Ready to Style Today's Look"}
            </h3>
            <p className="text-sm text-[#242424]/65">
              {statusMessage ||
                'Choose your preferences above and click "Generate AI Outfits" to receive ranked combinations from your closet.'}
            </p>
          </div>
          {statusMessage && (
            <Link
              to="/wardrobe"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium"
            >
              <Shirt className="w-4 h-4 text-[#B9A7E8]" />
              Go to My Wardrobe
            </Link>
          )}
        </div>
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
