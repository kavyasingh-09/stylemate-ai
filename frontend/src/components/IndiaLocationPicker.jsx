import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { INDIA_REGIONS, INDIA_STATES } from "../utils/constants";

export default function IndiaLocationPicker({
  value = "Delhi",
  onChange,
  loading = false,
  buttonLabel,
}) {
  const [open, setOpen] = useState(false);
  const [activeRegion, setActiveRegion] = useState("All");
  const [query, setQuery] = useState("");

  const currentMeta = useMemo(() => {
    const norm = (value || "Delhi").trim().toLowerCase();
    return (
      INDIA_STATES.find(
        (s) => s.state.toLowerCase() === norm || s.capital.toLowerCase() === norm
      ) || INDIA_STATES[0]
    );
  }, [value]);

  const filteredStates = useMemo(() => {
    return INDIA_STATES.filter((item) => {
      const matchRegion = activeRegion === "All" || item.region === activeRegion;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.state.toLowerCase().includes(q) ||
        item.capital.toLowerCase().includes(q);
      return matchRegion && matchQuery;
    });
  }, [activeRegion, query]);

  const handleSelect = (stateName) => {
    setOpen(false);
    setQuery("");
    if (onChange) onChange(stateName);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={loading}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F8F6F1] hover:bg-[#EEE9DF] border border-[#E8E3DA] text-xs font-semibold text-[#252525] transition-colors"
      >
        <MapPin className="w-3.5 h-3.5 text-[#8A6FD6] shrink-0" />
        <span>India · {buttonLabel || currentMeta.state}</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#77736D]" />
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252525]/45 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-2xl rounded-3xl bg-white border border-[#E8E3DA] soft-shadow-lg overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-[#F8F6F1] border-b border-[#E8E3DA] flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C7B8E8]/45 text-[11px] font-semibold text-[#252525] mb-1">
                    India Weather Studio
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#252525]">
                    Where from India?
                  </h3>
                  <p className="text-xs text-[#77736D]">
                    Select your Indian State or Union Territory to sync live weather & outfit advice
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full hover:bg-[#EEE9DF] transition-colors"
                  aria-label="Close location picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Search inside India */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Indian state or capital (e.g. Maharashtra, Mumbai, Kerala, Jaipur)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-xs focus:outline-none focus:border-[#C7B8E8]"
                  />
                </div>

                {/* Region Tabs */}
                <div className="flex flex-wrap gap-1.5 border-b border-[#E8E3DA] pb-3">
                  {INDIA_REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setActiveRegion(region)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        activeRegion === region
                          ? "bg-[#252525] text-[#F8F6F1]"
                          : "bg-[#F8F6F1] text-[#77736D] hover:bg-[#EEE9DF]"
                      }`}
                    >
                      {region === "All" ? `All States (${INDIA_STATES.length})` : region}
                    </button>
                  ))}
                </div>

                {/* States Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                  {filteredStates.map((item) => {
                    const isSelected = currentMeta.state === item.state;
                    return (
                      <button
                        key={item.state}
                        type="button"
                        onClick={() => handleSelect(item.state)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? "bg-[#C7B8E8]/45 border-[#C7B8E8] text-[#252525]"
                            : "bg-[#F8F6F1]/70 border-[#E8E3DA] hover:bg-[#EEE9DF]/70"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#252525] truncate">
                            {item.state}
                          </p>
                          <p className="text-[11px] text-[#77736D] truncate">
                            {item.capital} · {item.region} India
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#252525] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                  {filteredStates.length === 0 && (
                    <p className="col-span-2 py-8 text-center text-xs text-[#77736D]">
                      No Indian state matches "{query}".
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
