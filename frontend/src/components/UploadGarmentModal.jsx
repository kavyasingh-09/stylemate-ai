import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Cpu,
  ImagePlus,
  Loader2,
  Palette,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";
import { CATEGORIES, COLOURS, OCCASIONS, SEASONS } from "../utils/constants";

export default function UploadGarmentModal({ isOpen, onClose, onSaved }) {
  const { showToast } = useToast();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [useCutout, setUseCutout] = useState(true);

  const [form, setForm] = useState({
    clothing_name: "",
    category: "Tops",
    clothing_type: "",
    colour: "White",
    colour_hex: "#F4F4F0",
    secondary_colour: "",
    season: "All-Season",
    occasion: "Casual",
  });

  const resetState = () => {
    setFile(null);
    setPreviewUrl("");
    setAnalyzing(false);
    setSaving(false);
    setAnalysis(null);
    setUseCutout(true);
    setForm({
      clothing_name: "",
      category: "Tops",
      clothing_type: "",
      colour: "White",
      colour_hex: "#F4F4F0",
      secondary_colour: "",
      season: "All-Season",
      occasion: "Casual",
    });
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileSelected = async (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      showToast("Please select a valid image file (JPG, PNG, WebP).", "error");
      return;
    }
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setAnalysis(null);

    // Immediately trigger AI vision recognition
    setAnalyzing(true);
    try {
      const res = await api.analyzeImage(selectedFile);
      setAnalysis(res);
      setUseCutout(Boolean(res.studio_preview_url));
      if (res.studio_preview_url) {
        setPreviewUrl(resolveAssetUrl(res.studio_preview_url));
      }
      setForm({
        clothing_name: res.clothing_name || "",
        category: res.category || "Tops",
        clothing_type: res.clothing_type || "",
        colour: res.colour || "White",
        colour_hex: res.colour_hex || "#242424",
        secondary_colour: res.secondary_colour || "",
        season: res.season || "All-Season",
        occasion: res.occasion || "Casual",
      });
      showToast("AI vision analysis complete! Review or adjust tags below.", "success");
    } catch (err) {
      showToast(err.message || "AI analysis failed; you can enter details manually.", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleOccasionTag = (occ) => {
    const current = form.occasion
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.includes(occ);
    const next = exists ? current.filter((x) => x !== occ) : [...current, occ];
    setForm((prev) => ({
      ...prev,
      occasion: next.length ? next.join(", ") : "Casual",
    }));
  };

  const handleColourChange = (colourName) => {
    const found = COLOURS.find((c) => c.name === colourName);
    setForm((prev) => ({
      ...prev,
      colour: colourName,
      colour_hex: found ? found.hex : prev.colour_hex,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !analysis?.temp_image_path) {
      showToast("Please upload a garment photo first.", "error");
      return;
    }
    if (!form.clothing_name.trim()) {
      showToast("Please enter a clothing name.", "error");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("clothing_name", form.clothing_name.trim());
      fd.append("category", form.category);
      fd.append("clothing_type", form.clothing_type.trim() || form.category);
      fd.append("colour", form.colour);
      fd.append("colour_hex", form.colour_hex);
      if (form.secondary_colour) {
        fd.append("secondary_colour", form.secondary_colour);
      }
      fd.append("season", form.season);
      fd.append("occasion", form.occasion);

      if (analysis?.temp_image_path) {
        const chosenPath =
          useCutout && analysis.studio_image_path
            ? analysis.studio_image_path
            : analysis.original_image_path || analysis.temp_image_path;
        fd.append("temp_image_path", chosenPath);
        fd.append("ai_labels", JSON.stringify(analysis.ai_labels || []));
        fd.append("embedding", analysis.embedding || "");
      } else if (file) {
        fd.append("image", file);
      }

      const res = await api.addClothingItem(fd);
      showToast(res.message || "Added to your wardrobe!", "success");
      onSaved(res.item);
      handleClose();
    } catch (err) {
      showToast(err.message || "Could not save garment.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242424]/45 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="w-full max-w-3xl rounded-3xl bg-[#F8F7F4] border border-[#242424]/10 soft-shadow-lg overflow-hidden my-8"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#242424]/8">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#B9A7E8]/35 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#242424]" />
                </div>
                <div>
                  <h2 className="font-semibold text-base text-[#242424]">
                    Add Garment with AI Recognition
                  </h2>
                  <p className="text-xs text-[#242424]/55">
                    MobileNetV2 + OpenCV K-Means detects category, type & dominant colours
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-full hover:bg-[#E6DFD3]/50 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left: Image Upload + AI Insights */}
              <div className="md:col-span-5 space-y-4">
                <label className="block cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files?.[0])}
                  />
                  <div className="relative aspect-[4/5] rounded-2xl border-2 border-dashed border-[#242424]/20 bg-white overflow-hidden flex flex-col items-center justify-center group-hover:border-[#B9A7E8] transition-colors">
                    {previewUrl ? (
                      <>
                        <img
                          src={previewUrl}
                          alt="Garment preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#242424]/70 to-transparent text-white text-xs flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Upload className="w-3.5 h-3.5" /> Change Photo
                        </div>
                      </>
                    ) : (
                      <div className="p-6 text-center space-y-2.5">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#B9A7E8]/25 flex items-center justify-center">
                          <ImagePlus className="w-6 h-6 text-[#242424]" />
                        </div>
                        <p className="text-sm font-medium text-[#242424]">
                          Click to upload garment
                        </p>
                        <p className="text-xs text-[#242424]/50">
                          JPG, PNG or WebP · max 10MB
                        </p>
                      </div>
                    )}

                    {analyzing && (
                      <div className="absolute inset-0 bg-[#242424]/65 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2.5 p-4 text-center">
                        <Loader2 className="w-7 h-7 animate-spin text-[#B9A7E8]" />
                        <p className="text-sm font-medium">Running AI Vision Pipeline...</p>
                        <p className="text-[11px] text-white/75">
                          Extracting silhouette, ImageNet labels & dominant colours
                        </p>
                      </div>
                    )}
                  </div>
                </label>

                {analysis?.studio_preview_url && !analyzing && (
                  <div className="grid grid-cols-2 p-1 rounded-full bg-white border border-[#242424]/10 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setUseCutout(true);
                        setPreviewUrl(resolveAssetUrl(analysis.studio_preview_url));
                      }}
                      className={`py-1.5 rounded-full font-semibold transition-all ${
                        useCutout
                          ? "bg-[#242424] text-[#F8F7F4]"
                          : "text-[#242424]/65"
                      }`}
                    >
                      Studio Cutout
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUseCutout(false);
                        setPreviewUrl(resolveAssetUrl(analysis.original_preview_url));
                      }}
                      className={`py-1.5 rounded-full font-semibold transition-all ${
                        !useCutout
                          ? "bg-[#242424] text-[#F8F7F4]"
                          : "text-[#242424]/65"
                      }`}
                    >
                      Original Photo
                    </button>
                  </div>
                )}

                {/* AI Output Card */}
                {analysis && !analyzing && (
                  <div className="rounded-2xl bg-white border border-[#B9A7E8]/50 p-3.5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold flex items-center gap-1.5 text-[#242424]">
                        <Cpu className="w-3.5 h-3.5 text-[#7E66C4]" />
                        AI Prediction Ready
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B9A7E8]/30 font-medium">
                        Editable
                      </span>
                    </div>

                    {analysis.colour_palette?.length > 0 && (
                      <div>
                        <p className="text-[11px] text-[#242424]/55 mb-1.5 flex items-center gap-1">
                          <Palette className="w-3 h-3" /> Detected Colour Palette
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.colour_palette.map((sw, idx) => (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => handleColourChange(sw.name)}
                              className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#F8F7F4] border border-[#242424]/10 text-[11px] hover:border-[#7E66C4]"
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-[#242424]/15"
                                style={{ backgroundColor: sw.hex }}
                              />
                              <span>{sw.name}</span>
                              <span className="text-[#242424]/45">
                                {Math.round(sw.ratio * 100)}%
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.suggested_labels?.length > 0 && (
                      <div>
                        <p className="text-[11px] text-[#242424]/55 mb-1">
                          Suggested Labels (click to apply)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.suggested_labels.map((lbl) => (
                            <button
                              type="button"
                              key={lbl}
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  clothing_type: lbl,
                                  clothing_name: `${prev.colour} ${lbl}`,
                                }))
                              }
                              className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E6DFD3]/70 hover:bg-[#B9A7E8]/40 text-[#242424] transition-colors"
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Editable Metadata Form */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Clothing Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clothing_name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, clothing_name: e.target.value }))
                    }
                    placeholder="e.g. White Oversized Shirt"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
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
                      placeholder="e.g. Denim Jeans, Blazer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                      Primary Colour *
                    </label>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-7 h-7 rounded-lg border border-[#242424]/15 shrink-0"
                        style={{ backgroundColor: form.colour_hex }}
                      />
                      <select
                        value={form.colour}
                        onChange={(e) => handleColourChange(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                      >
                        {COLOURS.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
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
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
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
                    Suitable Occasions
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
                          onClick={() => toggleOccasionTag(occ)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                            active
                              ? "bg-[#242424] text-[#F8F7F4]"
                              : "bg-white border border-[#242424]/12 text-[#242424]/75 hover:border-[#B9A7E8]"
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
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-full text-sm font-medium text-[#242424]/70 hover:bg-[#E6DFD3]/50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || analyzing}
                    className="px-6 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save to Wardrobe
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
