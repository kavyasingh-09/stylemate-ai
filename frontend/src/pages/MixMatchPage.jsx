import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Layers,
  Loader2,
  RefreshCw,
  Shirt,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";

const SLOTS = [
  { key: "Tops", label: "Tops" },
  { key: "Bottoms", label: "Bottoms" },
  { key: "Shoes", label: "Shoes" },
  { key: "Accessories", label: "Accessories" },
];

export default function MixMatchPage() {
  const { showToast } = useToast();
  const [wardrobe, setWardrobe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [activeSlot, setActiveSlot] = useState("Tops");

  const [selected, setSelected] = useState({
    Tops: null,
    Bottoms: null,
    Shoes: null,
    Accessories: null,
  });

  useEffect(() => {
    api
      .getWardrobe()
      .then((res) => {
        const items = res.items || [];
        setWardrobe(items);
        // Pre-fill first available piece per slot so preview feels alive right away
        setSelected({
          Tops: items.find((i) => i.category === "Tops") || null,
          Bottoms: items.find((i) => i.category === "Bottoms") || null,
          Shoes: items.find((i) => i.category === "Shoes") || null,
          Accessories: items.find((i) => i.category === "Accessories") || null,
        });
      })
      .catch((err) => showToast(err.message || "Failed to load wardrobe.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const bySlot = useMemo(() => {
    const map = { Tops: [], Bottoms: [], Shoes: [], Accessories: [] };
    wardrobe.forEach((item) => {
      if (map[item.category]) map[item.category].push(item);
    });
    return map;
  }, [wardrobe]);

  const selectedList = SLOTS.map((s) => selected[s.key]).filter(Boolean);

  const handleSelectItem = (slot, item) => {
    setSelected((prev) => ({ ...prev, [slot]: item }));
  };

  const handleRemoveSlot = (slot) => {
    setSelected((prev) => ({ ...prev, [slot]: null }));
  };

  const handleReplaceRandom = (slot) => {
    const pool = bySlot[slot] || [];
    if (pool.length <= 1) {
      showToast(`Add more ${slot} to cycle alternatives.`, "info");
      return;
    }
    const currentId = selected[slot]?.id;
    const nextPool = pool.filter((i) => i.id !== currentId);
    const pick = nextPool[Math.floor(Math.random() * nextPool.length)];
    handleSelectItem(slot, pick);
  };

  const handleClear = () => {
    setSelected({ Tops: null, Bottoms: null, Shoes: null, Accessories: null });
    setOutfitName("");
  };

  const handleGenerateAlternative = () => {
    const next = { Tops: null, Bottoms: null, Shoes: null, Accessories: null };
    SLOTS.forEach(({ key }) => {
      const pool = bySlot[key] || [];
      if (pool.length === 0) return;
      const curId = selected[key]?.id;
      const filtered = pool.length > 1 ? pool.filter((i) => i.id !== curId) : pool;
      next[key] = filtered[Math.floor(Math.random() * filtered.length)];
    });
    setSelected(next);
    showToast("Generated a fresh mix from your wardrobe!", "success");
  };

  const handleSaveOutfit = async (saveToFavourites = true) => {
    if (selectedList.length === 0) {
      showToast("Select at least one piece to save an outfit.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await api.createCustomOutfit({
        item_ids: selectedList.map((i) => i.id),
        outfit_name: outfitName.trim() || null,
        occasion: "Casual",
        weather: "Cloudy",
        style: "Minimal",
        save_to_favourites: saveToFavourites,
      });
      showToast(
        `${res.message} (AI Harmony Score: ${res.outfit.score}%)`,
        "success"
      );
      setOutfitName("");
    } catch (err) {
      showToast(err.message || "Could not save outfit.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#252525]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C7B8E8]/40 text-xs font-semibold text-[#252525]">
            <Layers className="w-3.5 h-3.5" /> Interactive Composition Studio
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
            Mix & Match Studio
          </h1>
          <p className="text-sm text-[#77736D]">
            Select Tops, Bottoms, Shoes, and Accessories from your closet to compose custom outfits.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerateAlternative}
            className="px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#EEE9DF]/70 text-xs font-semibold flex items-center gap-1.5"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Alternative Combo
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2.5 rounded-full bg-white border border-[#E8E3DA] hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Selection
          </button>
        </div>
      </div>

      {wardrobe.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E8E3DA] p-12 text-center space-y-4">
          <Shirt className="w-8 h-8 mx-auto text-[#77736D]" />
          <p className="font-editorial text-2xl font-semibold">Add wardrobe pieces first</p>
          <Link
            to="/wardrobe"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold"
          >
            Go to My Wardrobe
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Central Outfit Preview Canvas */}
          <div className="lg:col-span-6 rounded-[2rem] bg-white border border-[#E8E3DA] p-6 soft-shadow space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-semibold">
                Outfit Preview Canvas
              </h2>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EEE9DF]">
                {selectedList.length} / 4 Slots Filled
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {SLOTS.map(({ key, label }) => {
                const item = selected[key];
                return (
                  <motion.div
                    key={key}
                    layout
                    onClick={() => setActiveSlot(key)}
                    className={`rounded-2xl border p-3 cursor-pointer transition-all ${
                      activeSlot === key
                        ? "border-[#C7B8E8] bg-[#C7B8E8]/12"
                        : "border-[#E8E3DA] bg-[#F8F6F1]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#77736D]">
                        {label}
                      </span>
                      {item && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReplaceRandom(key);
                            }}
                            title="Replace item"
                            className="p-1 rounded-full bg-white border border-[#E8E3DA] hover:bg-[#C7B8E8]/40"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveSlot(key);
                            }}
                            title="Remove item"
                            className="p-1 rounded-full bg-white border border-[#E8E3DA] hover:bg-rose-50 hover:text-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    {item ? (
                      <div className="space-y-2">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-[#E8E3DA]">
                          <img
                            src={resolveAssetUrl(item.image_url)}
                            alt={item.clothing_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs font-semibold truncate">{item.clothing_name}</p>
                      </div>
                    ) : (
                      <div className="aspect-[3/4] rounded-xl border border-dashed border-[#D9CBB9] flex flex-col items-center justify-center text-center p-3 text-[#77736D]">
                        <Shirt className="w-6 h-6 mb-1.5 opacity-60" />
                        <p className="text-[11px]">Click to pick {label}</p>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Save Bar */}
            <div className="pt-4 border-t border-[#E8E3DA] flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={outfitName}
                onChange={(e) => setOutfitName(e.target.value)}
                placeholder="Name your custom outfit (optional)"
                className="flex-1 px-4 py-2.5 rounded-full bg-[#F8F6F1] border border-[#E8E3DA] text-xs focus:outline-none focus:border-[#C7B8E8]"
              />
              <button
                type="button"
                disabled={saving || selectedList.length === 0}
                onClick={() => handleSaveOutfit(true)}
                className="px-6 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold hover:bg-[#3a3a3a] disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Heart className="w-3.5 h-3.5 text-[#C7B8E8]" />
                )}
                Save Outfit
              </button>
            </div>
          </div>

          {/* Right: 4-Category Wardrobe Picker */}
          <div className="lg:col-span-6 rounded-[2rem] bg-white border border-[#E8E3DA] p-6 soft-shadow space-y-5">
            <div className="flex flex-wrap gap-2 border-b border-[#E8E3DA] pb-4">
              {SLOTS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSlot(key)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    activeSlot === key
                      ? "bg-[#C7B8E8]/55 text-[#252525]"
                      : "bg-[#F8F6F1] text-[#77736D] hover:bg-[#EEE9DF]"
                  }`}
                >
                  {label} ({bySlot[key]?.length || 0})
                </button>
              ))}
            </div>

            {(bySlot[activeSlot] || []).length === 0 ? (
              <div className="py-12 text-center space-y-2 text-sm text-[#77736D]">
                <p>No {activeSlot} in your wardrobe yet.</p>
                <Link to="/wardrobe" className="underline font-semibold text-[#252525] text-xs">
                  Upload {activeSlot} →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[540px] overflow-y-auto pr-1">
                {bySlot[activeSlot].map((item) => {
                  const isChosen = selected[activeSlot]?.id === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleSelectItem(activeSlot, item)}
                      className={`text-left rounded-2xl border overflow-hidden transition-all group ${
                        isChosen
                          ? "border-[#252525] ring-2 ring-[#C7B8E8] bg-[#F8F6F1]"
                          : "border-[#E8E3DA] bg-white hover:border-[#252525]/40"
                      }`}
                    >
                      <div className="relative aspect-[3/4] bg-[#EEE9DF]/60 overflow-hidden">
                        <img
                          src={resolveAssetUrl(item.image_url)}
                          alt={item.clothing_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isChosen && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#252525] text-[#C7B8E8] text-[10px] font-semibold flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> Selected
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-semibold truncate">{item.clothing_name}</p>
                        <p className="text-[10px] text-[#77736D]">{item.colour}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
