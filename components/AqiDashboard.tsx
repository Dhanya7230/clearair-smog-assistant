"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { AqiData } from "@/lib/ai/schemas";
import { getAqiCategory } from "@/lib/domain/aqi-standards";
import { AqiGaugeCard } from "./aqi/AqiGaugeCard";
import { PollutantGrid } from "./aqi/PollutantGrid";
import { DiurnalForecastChart } from "./aqi/DiurnalForecastChart";
import { VulnerableGuidanceTabs } from "./aqi/VulnerableGuidanceTabs";

interface AqiDashboardProps {
  aqiData: AqiData | null;
  isLoading: boolean;
}

/**
 * Top-level Air Quality Dashboard container.
 * Displays real-time AQI, 4 primary criteria pollutants, diurnal trend, and health advice.
 */
export function AqiDashboard({ aqiData, isLoading }: AqiDashboardProps) {
  if (isLoading || !aqiData) {
    return (
      <section
        aria-labelledby="aqi-dashboard-title"
        aria-busy="true"
        className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm animate-pulse"
      >
        <div className="flex items-center space-x-2 mb-4">
          <h2
            id="aqi-dashboard-title"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
          >
            Live Air Quality Dashboard
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Loading...
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </section>
    );
  }

  const category = getAqiCategory(aqiData.aqi);

  return (
    <section
      aria-labelledby="aqi-dashboard-title"
      aria-busy="false"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm"
    >
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h2
              id="aqi-dashboard-title"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              Live Air Quality Dashboard
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {aqiData.locationName}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 inline" aria-hidden="true" />
            <span>
              Updated:{" "}
              {new Date(aqiData.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </p>
        </div>

        <div
          className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl border ${category.borderColorClass} ${category.bgColorClass} ${category.textColorClass}`}
        >
          {aqiData.aqi > 100 ? (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          )}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider">EPA Risk Level</div>
            <div className="text-sm font-bold">{category.label}</div>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-6">
        <AqiGaugeCard aqi={aqiData.aqi} category={category} />
        <PollutantGrid pm25={aqiData.pm25} pm10={aqiData.pm10} no2={aqiData.no2} o3={aqiData.o3} />
      </div>

      {/* Diurnal Inversion Scrubber Chart */}
      <DiurnalForecastChart hourly={aqiData.hourly} />

      {/* Vulnerable Groups Guidance */}
      <VulnerableGuidanceTabs category={category} />
    </section>
  );
}
