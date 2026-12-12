import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";
import { CATEGORIES, COLOURS, OCCASIONS, SEASONS } from "../utils/constants";

export default function EditGarmentModal({ item, onClose, onUpdated }) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [form, setForm] = useState({
    clothing_name: "",
    category: "Tops",
    clothing_type: "",
    colour: "White",
    season: "All-Season",
    occasion: "Casual",
  });

  useEffect(() => {
    if (!item) return;
    setForm({
      clothing_name: item.clothing_name || "",
      category: item.category || "Tops",
      clothing_type: item.clothing_type || "",
      colour: item.colour || "White",
      season: item.season || "All-Season",
      occasion: item.occasion || "Casual",
    });
    api
      .getClothingDetail(item.id)
      .then((res) => setSimilar(res.similar_items || []))
      .catch(() => setSimilar([]));
  }, [item]);

  if (!item) return null;

  const toggleOccasion = (occ) => {
    const list = form.occasion
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const next = list.includes(occ)
      ? list.filter((x) => x !== occ)
      : [...list, occ];
    setForm((prev) => ({
      ...prev,
      occasion: next.length ? next.join(", ") : "Casual",
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("clothing_name", form.clothing_name.trim());
      fd.append("category", form.category);
      fd.append("clothing_type", form.clothing_type.trim() || form.category);
      fd.append("colour", form.colour);
      fd.append("season", form.season);
      fd.append("occasion", form.occasion);
      const res = await api.updateClothingItem(item.id, fd);
      showToast("Wardrobe item updated.", "success");
      onUpdated(res.item);
      onClose();
    } catch (err) {
      showToast(err.message || "Update failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242424]/45 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="w-full max-w-3xl rounded-3xl bg-[#F8F7F4] border border-[#242424]/10 soft-shadow-lg overflow-hidden my-8"
        >
          <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#242424]/8">
            <h2 className="font-semibold text-base">Edit Garment & Visual Match</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#E6DFD3]/50"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5 space-y-4">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#242424]/8">
                <img
                  src={resolveAssetUrl(item.image_url)}
                  alt={item.clothing_name}
                  className="w-full h-full object-cover"
                />
              </div>

              {similar.length > 0 && (
                <div className="rounded-2xl bg-white p-3.5 border border-[#242424]/8 space-y-2.5">
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-[#242424]">
                    <Sparkles className="w-3.5 h-3.5 text-[#7E66C4]" />
                    Visually Similar in Wardrobe
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {similar.map((sim) => (
                      <div key={sim.id} className="space-y-1">
                        <div className="aspect-square rounded-xl overflow-hidden bg-[#F8F7F4]">
                          <img
                            src={resolveAssetUrl(sim.image_url)}
                            alt={sim.clothing_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-[10px] truncate font-medium">
                          {sim.clothing_name}
                        </p>
                        <p className="text-[10px] text-[#7E66C4] font-semibold">
                          {sim.similarity}% match
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                  Clothing Name
                </label>
                <input
                  type="text"
                  required
                  value={form.clothing_name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, clothing_name: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Clothing Type
                  </label>
                  <input
                    type="text"
                    value={form.clothing_type}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, clothing_type: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Colour
                  </label>
                  <select
                    value={form.colour}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, colour: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 text-sm"
                  >
                    {COLOURS.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Season
                  </label>
                  <select
                    value={form.season}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, season: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 text-sm"
                  >
                    {SEASONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-2">
                  Occasions
                </label>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map((occ) => {
                    const active = form.occasion
                      .split(",")
                      .map((s) => s.trim())
                      .includes(occ);
                    return (
                      <button
                        type="button"
                        key={occ}
                        onClick={() => toggleOccasion(occ)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 ${
                          active
                            ? "bg-[#242424] text-[#F8F7F4]"
                            : "bg-white border border-[#242424]/12 text-[#242424]/75"
                        }`}
                      >
                        {active && <Check className="w-3 h-3 text-[#B9A7E8]" />}
                        {occ}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#242424]/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full text-sm font-medium text-[#242424]/70 hover:bg-[#E6DFD3]/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
