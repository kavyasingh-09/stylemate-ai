import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Heart, Sparkles, Trash2, Wand2 } from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";
import { OutfitSkeletonGrid } from "../components/SkeletonCard";
import OutfitDetailModal from "../components/OutfitDetailModal";

export default function FavouritesPage() {
  const { showToast } = useToast();
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOutfit, setSelectedOutfit] = useState(null);

  const loadFavourites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listFavourites();
      setFavourites(res.favourites || []);
    } catch (err) {
      showToast(err.message || "Failed to load saved outfits.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadFavourites();
  }, [loadFavourites]);

  const handleRemove = async (outfit) => {
    try {
      await api.removeFavourite(outfit.id);
      showToast("Removed outfit from favourites.", "info");
      setFavourites((prev) => prev.filter((o) => o.id !== outfit.id));
      if (selectedOutfit?.id === outfit.id) {
        setSelectedOutfit(null);
      }
    } catch (err) {
      showToast(err.message || "Could not remove favourite.", "error");
    }
  };

  const handleReuse = async (e, outfit) => {
    e.stopPropagation();
    try {
      const res = await api.wearOutfit(outfit.id);
      showToast(res.message || "Outfit reused for today!", "success");
    } catch (err) {
      showToast(err.message || "Could not log reuse.", "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-[2rem] studio-banner border border-[#242424]/8 p-6 sm:p-8 soft-shadow flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-600" /> Saved Looks ({favourites.length})
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
            Favourite Outfits
          </h1>
          <p className="text-sm text-[#242424]/65 mt-1">
            Revisit your best AI-curated combinations and reuse them anytime.
          </p>
        </div>

        <Link
          to="/stylist"
          className="px-5 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all flex items-center gap-2 w-fit"
        >
          <Wand2 className="w-4 h-4 text-[#B9A7E8]" />
          Generate More Looks
        </Link>
      </div>

      {loading ? (
        <OutfitSkeletonGrid count={3} />
      ) : favourites.length === 0 ? (
        <div className="rounded-[2rem] bg-white border border-[#242424]/8 p-12 text-center space-y-4 soft-shadow">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#B9A7E8]/25 flex items-center justify-center">
            <Heart className="w-7 h-7 text-[#242424]" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold">
            No saved outfits yet
          </h2>
          <p className="text-sm text-[#242424]/65 max-w-md mx-auto">
            Generate outfits in the AI Stylist and tap the heart icon on any
            combination to build your personal lookbook.
          </p>
          <Link
            to="/stylist"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium"
          >
            <Sparkles className="w-4 h-4 text-[#B9A7E8]" />
            Open AI Stylist
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favourites.map((outfit, idx) => (
            <motion.div
              key={outfit.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => setSelectedOutfit(outfit)}
              className="rounded-3xl bg-white border border-[#242424]/8 p-5 soft-shadow hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7E66C4]">
                      {outfit.occasion} · {outfit.weather} · {outfit.score}%
                    </span>
                    <h3 className="font-semibold text-base text-[#242424]">
                      {outfit.outfit_name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(outfit);
                    }}
                    className="p-2 rounded-full bg-[#F8F7F4] text-[#242424]/55 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete from favourites"
                    aria-label="Delete from favourites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(outfit.items || []).slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#F1EFEA]"
                    >
                      <img
                        src={resolveAssetUrl(item.image_url)}
                        alt={item.clothing_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <p className="text-xs text-[#242424]/70 line-clamp-2 leading-relaxed">
                  {outfit.explanation}
                </p>
              </div>

              <div className="pt-3 border-t border-[#242424]/8 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => handleReuse(e, outfit)}
                  className="px-3.5 py-1.5 rounded-full bg-[#E6DFD3]/75 hover:bg-[#E6DFD3] text-xs font-medium flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  Reuse Outfit
                </button>
                <span className="text-xs font-semibold text-[#7E66C4]">
                  Inspect →
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <OutfitDetailModal
        outfit={selectedOutfit}
        onClose={() => setSelectedOutfit(null)}
        onToggleFavourite={handleRemove}
      />
    </div>
  );
}
