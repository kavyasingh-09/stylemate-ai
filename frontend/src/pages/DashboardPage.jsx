import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Layers,
  Plus,
  Shirt,
  Sparkles,
  Wand2,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import WeatherWidget from "../components/WeatherWidget";
import OutfitDetailModal from "../components/OutfitDetailModal";

export default function DashboardPage() {
  const { showToast } = useToast();
  const { setUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changingState, setChangingState] = useState(false);
  const [wearing, setWearing] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err) {
      showToast(err.message || "Failed to load dashboard.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleWearToday = async () => {
    const ootd = data?.outfit_of_the_day;
    if (!ootd) return;
    setWearing(true);
    try {
      const res = await api.wearOutfit(ootd.id);
      showToast(res.message || "Logged today's look!", "success");
    } catch (err) {
      showToast(err.message || "Could not log wear.", "error");
    } finally {
      setWearing(false);
    }
  };

  const handleToggleFavourite = async (outfit) => {
    try {
      if (outfit.is_favourite) {
        await api.removeFavourite(outfit.id);
        showToast("Removed from favourites.", "info");
      } else {
        await api.saveFavourite(outfit.id);
        showToast("Saved Outfit of the Day!", "success");
      }
      loadDashboard();
      if (selectedOutfit?.id === outfit.id) {
        setSelectedOutfit((prev) =>
          prev ? { ...prev, is_favourite: !prev.is_favourite } : null
        );
      }
    } catch (err) {
      showToast(err.message || "Could not update favourite.", "error");
    }
  };

  const handleChangeIndiaState = async (stateName) => {
    setChangingState(true);
    try {
      const prof = await api.updateProfile({ default_city: stateName });
      setUser(prof.user);
      const dash = await api.getDashboard();
      setData(dash);
      showToast(`Weather synced to ${stateName}, India`, "success");
    } catch (err) {
      showToast(err.message || "Could not update location.", "error");
    } finally {
      setChangingState(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-80 rounded-full bg-[#EEE9DF]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-80 rounded-3xl bg-white border border-[#E8E3DA]" />
          <div className="lg:col-span-4 h-80 rounded-3xl bg-white border border-[#E8E3DA]" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-3xl bg-white border border-[#E8E3DA]" />
          ))}
        </div>
      </div>
    );
  }

  const summary = data?.wardrobe_summary || {
    total: 0,
    tops: 0,
    bottoms: 0,
    shoes: 0,
    accessories: 0,
  };
  const ootd = data?.outfit_of_the_day;

  const overviewStats = [
    { label: "Total Items", value: summary.total },
    { label: "Tops", value: summary.tops },
    { label: "Bottoms", value: summary.bottoms },
    { label: "Shoes", value: summary.shoes },
    { label: "Accessories", value: summary.accessories },
  ];

  return (
    <div className="space-y-8">
      {/* A. Welcome Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#77736D]">
            {data?.user_name ? `${data.user_name}'s Atelier` : "Personal Studio"}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
            {data?.greeting || "Good Morning"}, Fashionista!
          </h1>
          <p className="text-sm text-[#77736D]">
            Let’s find your perfect look today.
          </p>
        </div>

        {/* F. Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/wardrobe"
            className="px-4 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold hover:bg-[#3a3a3a] transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-[#C7B8E8]" />
            Add Clothes
          </Link>
          <Link
            to="/stylist"
            className="px-4 py-2.5 rounded-full bg-[#C7B8E8]/55 hover:bg-[#C7B8E8]/80 text-[#252525] text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Generate Outfit
          </Link>
          <Link
            to="/mix-match"
            className="px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#EEE9DF]/70 text-[#252525] text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            Open Mix & Match
          </Link>
        </div>
      </div>

      {/* Main Split: Outfit of the Day + Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* C. Outfit of the Day */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 rounded-3xl bg-white border border-[#E8E3DA] p-6 sm:p-7 soft-shadow flex flex-col justify-between gap-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C7B8E8]/40 text-[#252525] text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Outfit of the Day
                {ootd ? ` · ${ootd.score}% Match` : ""}
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#252525]">
                {ootd ? ootd.outfit_name : "Upload clothes to unlock your daily look"}
              </h2>
            </div>

            {ootd && (
              <button
                type="button"
                onClick={() => handleToggleFavourite(ootd)}
                className={`p-2.5 rounded-full border transition-colors ${
                  ootd.is_favourite
                    ? "bg-rose-50 border-rose-200 text-rose-600"
                    : "bg-[#F8F6F1] border-[#E8E3DA] text-[#77736D] hover:text-rose-600"
                }`}
                aria-label="Favourite outfit of the day"
              >
                <Heart className={`w-4 h-4 ${ootd.is_favourite ? "fill-rose-600" : ""}`} />
              </button>
            )}
          </div>

          {ootd ? (
            <>
              <div
                onClick={() => setSelectedOutfit(ootd)}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 cursor-pointer"
              >
                {(ootd.items || []).slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#F8F6F1] border border-[#E8E3DA] overflow-hidden group"
                  >
                    <div className="aspect-[3/4] overflow-hidden">
                      <img
                        src={resolveAssetUrl(item.image_url)}
                        alt={item.clothing_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-semibold truncate text-[#252525]">
                        {item.clothing_name}
                      </p>
                      <p className="text-[11px] text-[#77736D]">{item.category}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E8E3DA]">
                <p className="text-xs text-[#77736D] max-w-xl leading-relaxed">
                  {ootd.explanation}
                </p>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleWearToday}
                    disabled={wearing}
                    className="px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold hover:bg-[#3a3a3a] transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C7B8E8]" />
                    {wearing ? "Logging..." : "Wear This Today"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#E8E3DA] p-10 text-center space-y-3">
              <Shirt className="w-8 h-8 mx-auto text-[#77736D]" />
              <p className="text-sm text-[#77736D]">
                Add Tops, Bottoms, and Shoes (or load our 10-piece starter kit) in My Wardrobe.
              </p>
              <Link
                to="/wardrobe"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold"
              >
                Go to My Wardrobe
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </motion.div>

        {/* B. Today's Weather + Quick Inspiration */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <WeatherWidget
            weather={data?.weather}
            onSelectState={handleChangeIndiaState}
            changingState={changingState}
          />

          <Link
            to="/moodboard"
            className="flex-1 rounded-3xl overflow-hidden border border-[#E8E3DA] relative min-h-[180px] group soft-shadow"
          >
            <img
              src="/editorial/look-minimal.jpg"
              alt="Style moodboard preview"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/80 via-[#252525]/25 to-transparent p-5 flex flex-col justify-end text-white">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7B8E8]">
                Inspiration Board
              </p>
              <p className="font-editorial text-2xl font-medium">
                Explore Style Moodboard →
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* D. Wardrobe Overview Stats */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#77736D]">
          Wardrobe Overview
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {overviewStats.map((st) => (
            <div
              key={st.label}
              className="rounded-3xl bg-white border border-[#E8E3DA] p-5 soft-shadow"
            >
              <p className="text-xs text-[#77736D] font-medium">{st.label}</p>
              <p className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mt-1">
                {st.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* E. Recently Added Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
            Recently Added
          </h2>
          <Link
            to="/wardrobe"
            className="text-xs font-semibold text-[#77736D] hover:text-[#252525]"
          >
            View All Pieces →
          </Link>
        </div>

        {(data?.recently_added || []).length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E8E3DA] p-8 text-center text-sm text-[#77736D]">
            No garments uploaded yet. Head to{" "}
            <Link to="/wardrobe" className="underline font-semibold text-[#252525]">
              My Wardrobe
            </Link>{" "}
            to upload your first piece.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {data.recently_added.map((item) => (
              <Link
                key={item.id}
                to="/wardrobe"
                className="rounded-2xl bg-white border border-[#E8E3DA] overflow-hidden soft-shadow group"
              >
                <div className="aspect-[3/4] bg-[#EEE9DF]/60 overflow-hidden">
                  <img
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.clothing_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold truncate text-[#252525]">
                    {item.clothing_name}
                  </p>
                  <p className="text-[11px] text-[#77736D]">{item.category}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <OutfitDetailModal
        outfit={selectedOutfit}
        onClose={() => setSelectedOutfit(null)}
        onToggleFavourite={handleToggleFavourite}
        onOutfitUpdated={() => loadDashboard()}
      />
    </div>
  );
}
