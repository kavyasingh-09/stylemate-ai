import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Heart,
  Palette,
  Shirt,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useToast } from "../hooks/useToast";

const PIE_FALLBACK = ["#242424", "#B9A7E8", "#D6C4A8", "#7E66C4", "#687244", "#8C9096"];

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalytics()
      .then((res) => setData(res))
      .catch((err) => showToast(err.message || "Failed to load analytics.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-full bg-[#E6DFD3]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-white" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-3xl bg-white" />
          <div className="h-80 rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const kpis = [
    {
      label: "Total Clothing Items",
      value: data.total_items,
      icon: Shirt,
      accent: "bg-[#B9A7E8]/30",
    },
    {
      label: "AI Outfits Curated",
      value: data.total_outfits,
      icon: Sparkles,
      accent: "bg-[#E6DFD3]/70",
    },
    {
      label: "Saved Favourites",
      value: data.total_favourites,
      icon: Heart,
      accent: "bg-rose-100",
    },
    {
      label: "Wardrobe Readiness",
      value: `${data.wardrobe_readiness}%`,
      icon: Award,
      accent: "bg-emerald-100",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-[2rem] studio-banner border border-[#242424]/8 p-6 sm:p-8 soft-shadow">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A7E8]/30 text-xs font-semibold mb-2">
          <BarChart3 className="w-3.5 h-3.5" /> Wardrobe Intelligence
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#242424]">
          Wardrobe Analytics
        </h1>
        <p className="text-sm text-[#242424]/65 mt-1">
          Insights into your garment distribution, colour signature, most-worn
          pieces, and top outfit combinations.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-3xl bg-white border border-[#242424]/8 p-5 soft-shadow flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-[#242424]/60">{kpi.label}</p>
              <p className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
                {kpi.value}
              </p>
            </div>
            <div className={`w-11 h-11 rounded-2xl ${kpi.accent} flex items-center justify-center`}>
              <kpi.icon className="w-5 h-5 text-[#242424]" />
            </div>
          </div>
        ))}
      </div>

      {data.total_items === 0 ? (
        <div className="rounded-3xl bg-white border border-[#242424]/8 p-12 text-center space-y-3">
          <p className="font-editorial text-2xl font-semibold">
            Upload garments to unlock wardrobe analytics
          </p>
          <p className="text-sm text-[#242424]/65">
            Once you add items to your closet, interactive charts will appear here.
          </p>
          <Link
            to="/wardrobe"
            className="inline-block px-6 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-xs font-medium"
          >
            Go to My Wardrobe
          </Link>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Category Distribution */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Category Distribution</h2>
                <span className="text-xs text-[#242424]/50">Pieces per category</span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.category_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 12, fill: "#242424" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#242424" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "14px",
                        border: "1px solid rgba(36,36,36,0.1)",
                        backgroundColor: "#FFFFFF",
                      }}
                    />
                    <Bar dataKey="count" radius={[10, 10, 0, 0]} fill="#242424">
                      {data.category_distribution.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={idx % 2 === 0 ? "#242424" : "#B9A7E8"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Favourite Colours */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#7E66C4]" />
                  Favourite Colours
                </h2>
                <span className="text-xs text-[#242424]/50">K-Means Palette</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.favourite_colours}
                      dataKey="count"
                      nameKey="colour"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {data.favourite_colours.map((entry, idx) => (
                        <Cell
                          key={entry.colour}
                          fill={entry.hex || PIE_FALLBACK[idx % PIE_FALLBACK.length]}
                          stroke="#E6DFD3"
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.favourite_colours.map((c) => (
                  <span
                    key={c.colour}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7F4] border border-[#242424]/10 text-xs"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-[#242424]/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.colour} ({c.count})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Usage & Popular Outfits Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Most Frequently Used Clothing */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-4">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#7E66C4]" />
                Most Frequently Used Pieces
              </h2>
              <div className="space-y-3">
                {data.most_frequently_used.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#F8F7F4]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolveAssetUrl(item.image_url)}
                        alt={item.clothing_name}
                        className="w-12 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {item.clothing_name}
                        </p>
                        <p className="text-xs text-[#242424]/55">
                          {item.category} · {item.colour}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#242424]/10 text-xs font-semibold">
                        {item.wear_count} wears
                      </span>
                      <p className="text-[10px] text-[#242424]/50 mt-0.5">
                        {item.outfit_appearances} AI looks
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular Outfit Combinations */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7E66C4]" />
                  Most Popular Outfit Combinations
                </h2>
                <Link
                  to="/stylist"
                  className="text-xs font-semibold text-[#7E66C4] hover:text-[#242424]"
                >
                  Generate New →
                </Link>
              </div>
              {data.popular_combinations.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#242424]/60">
                  No outfit combinations generated yet. Visit the AI Stylist to
                  create your first looks!
                </div>
              ) : (
                <div className="space-y-3">
                  {data.popular_combinations.map((combo) => (
                    <div
                      key={combo.id}
                      className="p-3.5 rounded-2xl bg-[#F8F7F4] border border-[#242424]/6 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">{combo.outfit_name}</p>
                          <p className="text-xs text-[#242424]/55">
                            {combo.occasion} · {combo.weather} · {combo.style}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#B9A7E8]/35 text-xs font-semibold">
                          {combo.score}%
                        </span>
                      </div>
                      <div className="flex gap-2 overflow-x-auto">
                        {combo.items.map((it) => (
                          <img
                            key={it.id}
                            src={resolveAssetUrl(it.image_url)}
                            alt={it.clothing_name}
                            title={it.clothing_name}
                            className="w-12 h-14 rounded-xl object-cover border border-white"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Wardrobe Gap Insights */}
          {data.wardrobe_gaps && data.wardrobe_gaps.length > 0 && (
            <div className="rounded-3xl bg-white border border-[#242424]/8 p-6 soft-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#7E66C4]" />
                    Wardrobe Gap Insights & Capsule Recommendations
                  </h2>
                  <p className="text-xs text-[#242424]/55 mt-0.5">
                    Actionable suggestions to unlock more outfit combinations across all weather conditions
                  </p>
                </div>
                <Link
                  to="/wardrobe"
                  className="text-xs font-semibold text-[#7E66C4] hover:text-[#242424]"
                >
                  Add Pieces →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.wardrobe_gaps.map((gap) => {
                  const badgeStyle =
                    gap.priority === "High"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : gap.priority === "Medium"
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200";
                  return (
                    <div
                      key={gap.title}
                      className="rounded-2xl bg-[#F8F7F4] border border-[#242424]/8 p-4 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle}`}
                          >
                            {gap.priority === "Good" ? "Optimal" : `${gap.priority} Impact`}
                          </span>
                          {gap.priority === "Good" && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-[#242424]">
                          {gap.title}
                        </h3>
                        <p className="text-xs text-[#242424]/70 leading-relaxed">
                          {gap.detail}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#242424]/8 text-[11px]">
                        <span className="text-[#242424]/50">Recommended addition: </span>
                        <span className="font-semibold text-[#242424]">
                          {gap.suggestion}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
