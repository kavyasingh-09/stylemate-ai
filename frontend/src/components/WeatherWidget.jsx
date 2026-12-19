import React from "react";
import { CloudRain, CloudSun, MapPin, Snowflake, Sun } from "lucide-react";
import IndiaLocationPicker from "./IndiaLocationPicker";

export default function WeatherWidget({ weather, onSelectState, changingState = false }) {
  if (!weather) return null;

  const cat = weather.weather_category || "Cloudy";
  const Icon =
    cat === "Rainy"
      ? CloudRain
      : cat === "Cold"
      ? Snowflake
      : cat === "Sunny"
      ? Sun
      : CloudSun;

  return (
    <div className="rounded-3xl bg-white border border-[#E8E3DA] p-5 sm:p-6 soft-shadow flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77736D]">
            <MapPin className="w-3.5 h-3.5 text-[#8A6FD6]" />
            <span>
              {weather.city}
              {weather.state && weather.state !== weather.city
                ? `, ${weather.state}`
                : ""}{" "}
              · India
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="font-editorial text-4xl font-semibold text-[#252525]">
              {weather.temperature_c}°C
            </span>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EEE9DF] text-[#252525]">
              {weather.condition}
            </span>
          </div>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-[#252525] text-[#C7B8E8] flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6" />
        </div>
      </div>

      {onSelectState && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77736D]">
            Where from India?
          </span>
          <IndiaLocationPicker
            value={weather.state || weather.city || "Delhi"}
            onChange={onSelectState}
            loading={changingState}
          />
        </div>
      )}

      <div className="rounded-2xl bg-[#F8F6F1] border border-[#E8E3DA] p-3.5 space-y-1">
        <p className="text-xs font-semibold text-[#252525]">
          AI Weather Guidance
        </p>
        <p className="text-xs text-[#77736D] leading-relaxed">
          {weather.guidance}
        </p>
      </div>
    </div>
  );
}
