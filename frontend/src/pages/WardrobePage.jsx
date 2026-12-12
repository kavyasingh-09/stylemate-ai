import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Edit3,
  Loader2,
  Plus,
  Search,
  Shirt,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";
import { WardrobeSkeletonGrid } from "../components/SkeletonCard";
import UploadGarmentModal from "../components/UploadGarmentModal";
import EditGarmentModal from "../components/EditGarmentModal";
import { CATEGORIES } from "../utils/constants";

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

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchWardrobe = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getWardrobe({
        search,
        category: selectedCategory,
        colour: selectedColour,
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
  }, [search, selectedCategory, selectedColour, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWardrobe();
    }, 180);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-[2rem] studio-banner border border-[#242424]/8 p-6 sm:p-8 soft-shadow flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold mb-2">
            <Shirt className="w-3.5 h-3.5" />
            <span>Total Pieces: {totalCount}</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
            My Digital Wardrobe
          </h1>
          <p className="text-sm text-[#242424]/65 mt-1">
            Upload garments, review AI-detected colours & categories, and curate
            your closet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalCount < 6 && (
            <button
              onClick={handleSeedStarter}
              disabled={seeding}
              className="px-4 py-2.5 rounded-full bg-white border border-[#242424]/15 text-sm font-medium hover:border-[#B9A7E8] transition-all flex items-center gap-2"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#7E66C4]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#7E66C4]" />
              )}
              {seeding ? "Analyzing Starter Kit..." : "Load Starter Wardrobe"}
            </button>
          )}
          <button
            onClick={() => setUploadOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all flex items-center gap-2 soft-shadow"
          >
            <Plus className="w-4 h-4 text-[#B9A7E8]" />
            Add Clothing Piece
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-3xl bg-white border border-[#242424]/8 p-4 sm:p-5 soft-shadow space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#242424]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by garment name, colour, type, or occasion..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/10 focus:outline-none focus:border-[#7E66C4] text-sm"
            />
          </div>

          <select
            value={selectedColour}
            onChange={(e) => setSelectedColour(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/10 text-sm min-w-[160px]"
            aria-label="Filter by colour"
          >
            <option value="All">All Colours</option>
            {availableColours.map((col) => (
              <option key={col} value={col}>
                {col} ({colourCounts[col]})
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === "All"
                ? "bg-[#242424] text-[#F8F7F4]"
                : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
            }`}
          >
            All ({totalCount})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-[#242424] text-[#F8F7F4]"
                  : "bg-[#F8F7F4] text-[#242424]/75 hover:bg-[#E6DFD3]/60"
              }`}
            >
              {cat} ({categoryCounts[cat] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <WardrobeSkeletonGrid count={8} />
      ) : totalCount === 0 ? (
        /* Empty Wardrobe State */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] bg-white border border-[#242424]/8 p-10 sm:p-14 text-center space-y-5 soft-shadow"
        >
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#B9A7E8]/30 flex items-center justify-center">
            <Shirt className="w-8 h-8 text-[#242424]" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="font-editorial text-3xl font-semibold">
              Your digital closet is empty
            </h2>
            <p className="text-sm text-[#242424]/65 leading-relaxed">
              Upload photos of your real clothes to run AI garment recognition,
              or load our 10-piece AI-analyzed starter kit to explore outfit
              generation right away.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setUploadOpen(true)}
              className="px-6 py-3 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-[#B9A7E8]" />
              Upload First Garment
            </button>
            <button
              onClick={handleSeedStarter}
              disabled={seeding}
              className="px-6 py-3 rounded-full bg-[#E6DFD3]/80 text-[#242424] text-sm font-medium hover:bg-[#E6DFD3] flex items-center gap-2"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#7E66C4]" />
              )}
              {seeding ? "Generating & Analyzing..." : "Load Starter Wardrobe (10 Pieces)"}
            </button>
          </div>
        </motion.div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#242424]/8 p-10 text-center space-y-3">
          <p className="text-base font-medium">No pieces match your current filters.</p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
              setSelectedColour("All");
            }}
            className="px-4 py-2 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                className="group rounded-3xl bg-white border border-[#242424]/8 overflow-hidden soft-shadow hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div
                  onClick={() => setEditingItem(item)}
                  className="relative aspect-[4/5] bg-[#F1EFEA] overflow-hidden cursor-pointer"
                >
                  <img
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.clothing_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-semibold text-[#242424]">
                    {item.category}
                  </span>
                  <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingItem(item);
                      }}
                      className="p-2 rounded-full bg-white/95 text-[#242424] hover:bg-[#B9A7E8] transition-colors shadow-sm"
                      title="Edit piece"
                      aria-label="Edit piece"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item);
                      }}
                      className="p-2 rounded-full bg-white/95 text-rose-600 hover:bg-rose-50 transition-colors shadow-sm"
                      title="Delete piece"
                      aria-label="Delete piece"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-semibold text-sm text-[#242424] truncate">
                      {item.clothing_name}
                    </h3>
                    <p className="text-xs text-[#242424]/55 truncate">
                      {item.clothing_type} · {item.season}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#242424]/6">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242424]/80">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#242424]/15"
                        style={{ backgroundColor: item.colour_hex }}
                      />
                      {item.colour}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E6DFD3]/65 text-[#242424]/80 max-w-[125px] truncate">
                      {item.occasion}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {totalCount >= 3 && (
            <div className="rounded-3xl bg-gradient-to-r from-[#242424] to-[#34323B] text-[#F8F7F4] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#B9A7E8]/25 flex items-center justify-center">
                  <Wand2 className="w-5 h-5 text-[#B9A7E8]" />
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    Your wardrobe is ready for AI styling!
                  </p>
                  <p className="text-xs text-[#F8F7F4]/70">
                    Generate weather-aware outfit combinations from these {totalCount} pieces.
                  </p>
                </div>
              </div>
              <Link
                to="/stylist"
                className="px-5 py-2.5 rounded-full bg-[#B9A7E8] text-[#242424] text-xs font-semibold hover:bg-[#cbbcf0] transition-colors shrink-0"
              >
                Open AI Stylist
              </Link>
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
