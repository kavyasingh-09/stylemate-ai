import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Loader2,
  Plus,
  Search,
  Shirt,
  Sparkles,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { api } from "../services/api";
import { useToast } from "../hooks/useToast";
import { WardrobeSkeletonGrid } from "../components/SkeletonCard";
import UploadGarmentModal from "../components/UploadGarmentModal";
import EditGarmentModal from "../components/EditGarmentModal";
import ClothingCard from "../components/ClothingCard";
import { CATEGORIES, SEASONS } from "../utils/constants";

const ASPECT_CYCLE = ["aspect-[3/4]", "aspect-[4/5]", "aspect-square", "aspect-[3/4]"];

export default function WardrobePage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [colourCounts, setColourCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedColour, setSelectedColour] = useState("All");
  const [selectedSeason, setSelectedSeason] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [favouritesOnly, setFavouritesOnly] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const fetchWardrobe = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getWardrobe({
        search,
        category: selectedCategory,
        colour: selectedColour,
        season: selectedSeason,
        sort: sortBy,
        favourites_only: favouritesOnly,
      });
      setItems(data.items || []);
      setTotalCount(data.total_count || 0);
      setCategoryCounts(data.category_counts || {});
      setColourCounts(data.colour_counts || {});
    } catch (err) {
      showToast(err.message || "Failed to load wardrobe.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedColour, selectedSeason, sortBy, favouritesOnly, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWardrobe();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchWardrobe]);

  const handleDelete = async (item) => {
    try {
      await api.deleteClothingItem(item.id);
      showToast(`Removed "${item.clothing_name}" from wardrobe.`, "info");
      fetchWardrobe();
    } catch (err) {
      showToast(err.message || "Could not delete piece.", "error");
    }
  };

  const handleToggleFavourite = async (item) => {
    try {
      const res = await api.toggleClothingFavourite(item.id);
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, is_favourite: res.is_favourite } : it
        )
      );
      showToast(res.message, "success");
    } catch (err) {
      showToast(err.message || "Could not update favourite.", "error");
    }
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      const res = await api.seedStarterWardrobe();
      showToast(res.message || "Starter wardrobe loaded!", "success");
      fetchWardrobe();
    } catch (err) {
      showToast(err.message || "Could not load starter wardrobe.", "error");
    } finally {
      setSeeding(false);
    }
  };

  const availableColours = Object.keys(colourCounts);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8E3DA] text-xs font-semibold text-[#252525]">
            <Shirt className="w-3.5 h-3.5" />
            <span>{totalCount} Cataloged Pieces</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
            My Digital Wardrobe
          </h1>
          <p className="text-sm text-[#77736D]">
            Your Pinterest-inspired closet with studio cutouts and AI garment tags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {totalCount < 6 && (
            <button
              onClick={handleSeedStarter}
              disabled={seeding}
              className="px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] text-xs font-semibold hover:bg-[#EEE9DF]/70 transition-all flex items-center gap-2"
            >
              {seeding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {seeding ? "Analyzing Kit..." : "Load Starter Kit"}
            </button>
          )}
          <button
            onClick={() => setUploadOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs sm:text-sm font-medium hover:bg-[#3a3a3a] transition-all flex items-center gap-2 soft-shadow"
          >
            <Plus className="w-4 h-4 text-[#C7B8E8]" />
            Add Clothes
          </button>
        </div>
      </div>

      {/* Drag-and-Drop Upload Banner */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          setUploadOpen(true);
        }}
        onClick={() => setUploadOpen(true)}
        className={`rounded-3xl border-2 border-dashed p-5 cursor-pointer transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isDragging
            ? "border-[#C7B8E8] bg-[#C7B8E8]/20"
            : "border-[#D9CBB9] bg-white/80 hover:border-[#252525]/40"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EEE9DF] flex items-center justify-center shrink-0">
            <UploadCloud className="w-6 h-6 text-[#252525]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#252525]">
              Drag & drop clothing photos or click to upload
            </p>
            <p className="text-xs text-[#77736D]">
              AI automatically creates a studio cutout and suggests category, labels & colour palette.
            </p>
          </div>
        </div>
        <span className="px-4 py-2 rounded-full bg-[#C7B8E8]/45 text-[#252525] text-xs font-semibold shrink-0">
          AI Auto-Tagging
        </span>
      </div>

      {/* Search, Filters & Sorting */}
      <div className="rounded-3xl bg-white border border-[#E8E3DA] p-4 sm:p-5 soft-shadow space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, colour, type, or occasion..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] focus:outline-none focus:border-[#C7B8E8] text-sm"
            />
          </div>

          <select
            value={selectedColour}
            onChange={(e) => setSelectedColour(e.target.value)}
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-xs font-medium"
            aria-label="Filter by colour"
          >
            <option value="All">All Colours</option>
            {availableColours.map((col) => (
              <option key={col} value={col}>
                {col} ({colourCounts[col]})
              </option>
            ))}
          </select>

          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-xs font-medium"
            aria-label="Filter by season"
          >
            <option value="All">All Seasons</option>
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="md:col-span-3 px-3 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-xs font-medium"
            aria-label="Sort items"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="most_worn">Sort: Most Worn</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>

        {/* Category Pills + Favourites Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === "All"
                  ? "bg-[#252525] text-[#F8F6F1]"
                  : "bg-[#F8F6F1] text-[#77736D] hover:bg-[#EEE9DF]"
              }`}
            >
              All ({totalCount})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-[#252525] text-[#F8F6F1]"
                    : "bg-[#F8F6F1] text-[#77736D] hover:bg-[#EEE9DF]"
                }`}
              >
                {cat} ({categoryCounts[cat] || 0})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFavouritesOnly((v) => !v)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              favouritesOnly
                ? "bg-[#C7B8E8]/55 border-[#C7B8E8] text-[#252525]"
                : "bg-white border-[#E8E3DA] text-[#77736D] hover:text-[#252525]"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favouritesOnly ? "fill-[#252525]" : ""}`} />
            Favourites Only
          </button>
        </div>
      </div>

      {/* Content: Pinterest Masonry Grid */}
      {loading ? (
        <WardrobeSkeletonGrid count={8} />
      ) : totalCount === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white border border-[#E8E3DA] p-12 text-center space-y-5 soft-shadow"
        >
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#EEE9DF] flex items-center justify-center">
            <Shirt className="w-8 h-8 text-[#252525]" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="font-editorial text-3xl font-semibold">
              Your digital closet is empty
            </h2>
            <p className="text-sm text-[#77736D] leading-relaxed">
              Upload garment photos to trigger AI recognition & studio cutouts, or
              load our 10-piece starter wardrobe to start styling instantly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setUploadOpen(true)}
              className="px-6 py-3 rounded-full bg-[#252525] text-[#F8F6F1] text-sm font-medium hover:bg-[#3a3a3a] flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-[#C7B8E8]" />
              Upload First Garment
            </button>
            <button
              onClick={handleSeedStarter}
              disabled={seeding}
              className="px-6 py-3 rounded-full bg-[#C7B8E8]/55 text-[#252525] text-sm font-semibold hover:bg-[#C7B8E8]/80 flex items-center gap-2"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {seeding ? "Preparing..." : "Load Starter Wardrobe"}
            </button>
          </div>
        </motion.div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E8E3DA] p-10 text-center space-y-3">
          <p className="text-base font-medium">No pieces match your current filters.</p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
              setSelectedColour("All");
              setSelectedSeason("All");
              setFavouritesOnly(false);
            }}
            className="px-4 py-2 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-medium"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="columns-2 md:columns-3 xl:columns-4 gap-5">
            {items.map((item, idx) => (
              <ClothingCard
                key={item.id}
                item={item}
                index={idx}
                aspectClass={ASPECT_CYCLE[idx % ASPECT_CYCLE.length]}
                onEdit={(it) => setEditingItem(it)}
                onDelete={handleDelete}
                onToggleFavourite={handleToggleFavourite}
              />
            ))}
          </div>

          {totalCount >= 3 && (
            <div className="rounded-3xl bg-[#252525] text-[#F8F6F1] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#C7B8E8]/25 flex items-center justify-center">
                  <Wand2 className="w-5 h-5 text-[#C7B8E8]" />
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    Ready to create cohesive outfits?
                  </p>
                  <p className="text-xs text-[#F8F6F1]/70">
                    Style all {totalCount} pieces in AI Stylist or the Mix & Match Studio.
                  </p>
                </div>
              </div>
              <div className="flex gap-2.5 shrink-0">
                <Link
                  to="/mix-match"
                  className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#F8F6F1] text-xs font-semibold"
                >
                  Mix & Match
                </Link>
                <Link
                  to="/stylist"
                  className="px-5 py-2.5 rounded-full bg-[#C7B8E8] text-[#252525] text-xs font-semibold hover:bg-[#d5c9ee]"
                >
                  AI Stylist
                </Link>
              </div>
            </div>
          )}
        </>
      )}

      <UploadGarmentModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSaved={() => fetchWardrobe()}
      />

      <EditGarmentModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onUpdated={() => fetchWardrobe()}
      />
    </div>
  );
}
