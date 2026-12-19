import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Loader2, Plus, StickyNote, Trash2, X } from "lucide-react";
import { api } from "../services/api";
import { useToast } from "../hooks/useToast";

export default function MoodboardPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [collections, setCollections] = useState([]);
  const [activeCollection, setActiveCollection] = useState("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [adding, setAdding] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [newForm, setNewForm] = useState({
    title: "",
    collection_name: "Minimal",
    category: "Colour Palette",
    note: "",
    palette: "#F8F6F1,#C7B8E8,#D9CBB9,#252525",
  });

  const loadBoard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listMoodboard({
        collection: activeCollection,
        saved_only: savedOnly,
      });
      setItems(res.items || []);
      setCollections(res.collections || []);
    } catch (err) {
      showToast(err.message || "Could not load moodboard.", "error");
    } finally {
      setLoading(false);
    }
  }, [activeCollection, savedOnly, showToast]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const handleToggleSave = async (item) => {
    try {
      const res = await api.updateMoodboardItem(item.id, { is_saved: !item.is_saved });
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
      showToast(res.item.is_saved ? "Saved to collection." : "Unsaved pin.", "info");
    } catch (err) {
      showToast(err.message || "Could not update pin.", "error");
    }
  };

  const handleSaveNote = async (item) => {
    try {
      const res = await api.updateMoodboardItem(item.id, { note: noteDraft });
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
      setEditingNoteId(null);
      showToast("Personal note saved!", "success");
    } catch (err) {
      showToast(err.message || "Could not save note.", "error");
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.deleteMoodboardItem(item.id);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      showToast("Removed from moodboard.", "info");
    } catch (err) {
      showToast(err.message || "Could not delete pin.", "error");
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const paletteList = newForm.palette
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.startsWith("#"));
      await api.createMoodboardItem({
        title: newForm.title,
        collection_name: newForm.collection_name,
        category: newForm.category,
        note: newForm.note,
        palette: paletteList,
        aspect_ratio: "square",
      });
      showToast("Added inspiration pin!", "success");
      setAdding(false);
      setNewForm({
        title: "",
        collection_name: "Minimal",
        category: "Colour Palette",
        note: "",
        palette: "#F8F6F1,#C7B8E8,#D9CBB9,#252525",
      });
      loadBoard();
    } catch (err) {
      showToast(err.message || "Could not add inspiration.", "error");
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8E3DA] text-xs font-semibold">
            <Bookmark className="w-3.5 h-3.5" /> Fashion Inspiration Board
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
            Style Moodboard
          </h1>
          <p className="text-sm text-[#77736D]">
            Curate editorial outfits, save colour palettes, and attach personal styling notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs sm:text-sm font-medium hover:bg-[#3a3a3a] flex items-center gap-2 w-fit"
        >
          {adding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4 text-[#C7B8E8]" />}
          {adding ? "Close Form" : "Add Inspiration"}
        </button>
      </div>

      {/* Add Form */}
      {adding && (
        <form
          onSubmit={handleAdd}
          className="rounded-3xl bg-white border border-[#E8E3DA] p-6 soft-shadow grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            required
            value={newForm.title}
            onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
            placeholder="Inspiration title (e.g. Autumn Beige & Espresso)"
            className="px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
          />
          <input
            type="text"
            value={newForm.collection_name}
            onChange={(e) => setNewForm({ ...newForm, collection_name: e.target.value })}
            placeholder="Collection (e.g. Minimal, Formal, College)"
            className="px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
          />
          <input
            type="text"
            value={newForm.palette}
            onChange={(e) => setNewForm({ ...newForm, palette: e.target.value })}
            placeholder="Hex palette separated by commas"
            className="px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
          />
          <input
            type="text"
            value={newForm.note}
            onChange={(e) => setNewForm({ ...newForm, note: e.target.value })}
            placeholder="Personal styling note..."
            className="px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold"
            >
              Save Pin to Moodboard
            </button>
          </div>
        </form>
      )}

      {/* Collections Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCollection("All")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              activeCollection === "All"
                ? "bg-[#252525] text-[#F8F6F1]"
                : "bg-white border border-[#E8E3DA] text-[#77736D]"
            }`}
          >
            All Collections
          </button>
          {collections.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setActiveCollection(col)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                activeCollection === col
                  ? "bg-[#C7B8E8]/60 text-[#252525]"
                  : "bg-white border border-[#E8E3DA] text-[#77736D]"
              }`}
            >
              {col}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
            savedOnly
              ? "bg-[#252525] text-[#F8F6F1] border-[#252525]"
              : "bg-white text-[#77736D] border-[#E8E3DA]"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? "fill-[#C7B8E8]" : ""}`} />
          Saved Only
        </button>
      </div>

      {/* Masonry Layout */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#252525]" />
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.04, 0.25) }}
              className="break-inside-avoid mb-5 rounded-3xl bg-white border border-[#E8E3DA] overflow-hidden soft-shadow group"
            >
              {item.image_url ? (
                <div
                  className={`relative overflow-hidden bg-[#EEE9DF] ${
                    item.aspect_ratio === "tall" ? "aspect-[3/4]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 text-[11px] font-semibold">
                    {item.collection_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleSave(item)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/92 hover:bg-[#C7B8E8] transition-colors"
                    title="Save inspiration"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${item.is_saved ? "fill-[#252525]" : ""}`}
                    />
                  </button>
                </div>
              ) : (
                /* Colour Combination Card */
                <div className="p-5 bg-[#F8F6F1] border-b border-[#E8E3DA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77736D]">
                      Colour Combination
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(item)}
                      className="p-1.5 rounded-full bg-white border border-[#E8E3DA]"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${item.is_saved ? "fill-[#252525]" : ""}`} />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 h-24 rounded-2xl overflow-hidden border border-[#E8E3DA]">
                    {(item.palette || []).slice(0, 4).map((hex, pIdx) => (
                      <div key={pIdx} style={{ backgroundColor: hex }} title={hex} />
                    ))}
                  </div>
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-editorial text-xl font-semibold text-[#252525] leading-snug">
                    {item.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-1.5 rounded-full text-[#77736D] hover:text-rose-600 hover:bg-rose-50"
                    title="Delete pin"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {item.image_url && item.palette?.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    {item.palette.map((hex, pIdx) => (
                      <span
                        key={pIdx}
                        title={hex}
                        className="w-4 h-4 rounded-full border border-[#252525]/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}

                {editingNoteId === item.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="text-xs text-[#77736D]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNote(item)}
                        className="px-3 py-1 rounded-full bg-[#252525] text-[#F8F6F1] text-xs font-semibold"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-[#77736D] leading-relaxed">
                      {item.note || "Add a personal styling note..."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(item.id);
                        setNoteDraft(item.note || "");
                      }}
                      className="p-1.5 rounded-full text-[#77736D] hover:text-[#252525] hover:bg-[#EEE9DF] shrink-0"
                      title="Edit note"
                    >
                      <StickyNote className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
