"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { HourlyAqiItem } from "@/lib/ai/schemas";
import { getAqiCategory } from "@/lib/domain/aqi-standards";

interface DiurnalForecastChartProps {
  hourly: HourlyAqiItem[];
}

/**
 * 24-hour diurnal trend scrubber visualizing thermal inversion dispersion.
 */
export function DiurnalForecastChart({ hourly }: DiurnalForecastChartProps) {
  if (!hourly || hourly.length === 0) return null;

  return (
    <div className="mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            24-Hour Forecast &amp; Inversion Dispersion Timing
          </h3>
        </div>
        <span className="text-[11px] text-slate-700 dark:text-slate-300">
          💡 Tip: Schedule outdoor tasks during the midday dip (1–3 PM)
        </span>
      </div>

      <div
        className="flex items-end space-x-1.5 overflow-x-auto pb-2 pt-6 focus:outline-none"
        role="region"
        aria-label="24-Hour Air Quality Forecast Chart"
      >
        {hourly.slice(0, 16).map((item, idx) => {
          const hourCategory = getAqiCategory(item.aqi);
          const heightPct = Math.min(100, Math.max(15, Math.round((item.aqi / 300) * 100)));
          const hourLabel = item.time.includes("T")
            ? (item.time.split("T")[1]?.slice(0, 5) ?? `${idx}:00`)
            : `${idx}:00`;

          return (
            <div
              key={idx}
              className="flex flex-col items-center flex-shrink-0 w-12 group cursor-pointer"
              title={`${hourLabel}: AQI ${item.aqi} (${hourCategory.label}), PM2.5: ${item.pm25} µg/m³`}
            >
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {item.aqi}
              </span>
              <div className="w-8 h-24 bg-slate-200 dark:bg-slate-700 rounded-t flex items-end overflow-hidden">
                <div
                  className="w-full rounded-t transition-all duration-300"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: hourCategory.colorHex,
                  }}
                  aria-hidden="true"
                />
              </div>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 font-mono">
                {hourLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
