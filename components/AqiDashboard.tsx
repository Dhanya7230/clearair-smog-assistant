"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  Activity,
  HeartPulse,
  Baby,
  UserCheck,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { AqiData } from "@/lib/ai/schemas";
import { getAqiCategory } from "@/lib/domain/aqi-standards";

interface AqiDashboardProps {
  aqiData: AqiData | null;
  isLoading: boolean;
}

export function AqiDashboard({ aqiData, isLoading }: AqiDashboardProps) {
  const [activeTab, setActiveTab] = useState<"general" | "children" | "asthma" | "elderly">("general");

  if (isLoading || !aqiData) {
    return (
      <section
        aria-labelledby="aqi-dashboard-title"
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
        <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </section>
    );
  }

  const category = getAqiCategory(aqiData.aqi);

  // Pollutant evaluation against WHO guidelines
  // WHO Guidelines: PM2.5 24h = 15 µg/m³; PM10 24h = 45 µg/m³; NO2 24h = 25 µg/m³
  const pm25Ratio = Math.round((aqiData.pm25 / 15) * 10) / 10;
  const pm10Ratio = Math.round((aqiData.pm10 / 45) * 10) / 10;
  const no2Ratio = Math.round((aqiData.no2 / 25) * 10) / 10;

  return (
    <section
      aria-labelledby="aqi-dashboard-title"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm"
    >
      {/* Header */}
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
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 inline" aria-hidden="true" />
            <span>Updated: {new Date(aqiData.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </p>
        </div>

        {/* Severity Badge */}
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
        {/* Big AQI Gauge */}
        <div
          className={`lg:col-span-4 rounded-xl p-5 border ${category.borderColorClass} ${category.bgColorClass} flex flex-col justify-between`}
        >
          <div>
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-600 dark:text-slate-400">
              US Air Quality Index (AQI)
            </span>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                {aqiData.aqi}
              </span>
              <span className="text-sm font-medium text-slate-500">/ 500</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
              {category.shortDescription}
            </p>
          </div>
        </div>

        {/* 4 Core Pollutants */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {/* PM2.5 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">PM2.5</span>
                <span className="text-[10px] font-bold text-rose-800 dark:text-rose-300">
                  {pm25Ratio > 1 ? `${pm25Ratio}x WHO` : "Within WHO"}
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {Math.round(aqiData.pm25)}
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">µg/m³</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">Fine combustion soot (alveolar penetration)</p>
          </div>

          {/* PM10 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">PM10</span>
                <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">
                  {pm10Ratio > 1 ? `${pm10Ratio}x WHO` : "Within WHO"}
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {Math.round(aqiData.pm10)}
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">µg/m³</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">Coarse road dust &amp; resuspended particles</p>
          </div>

          {/* NO2 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">NO₂</span>
                <span className="text-[10px] font-bold text-blue-800 dark:text-cyan-300">
                  {no2Ratio > 1 ? `${no2Ratio}x WHO` : "Within WHO"}
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {Math.round(aqiData.no2)}
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">µg/m³</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">Vehicle exhaust &amp; gas burner byproduct</p>
          </div>

          {/* O3 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">O₃</span>
                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                  Ozone
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {Math.round(aqiData.o3)}
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">µg/m³</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">Photochemical smog oxidant</p>
          </div>
        </div>
      </div>

      {/* Hourly Inversion & Dispersion Scrubber (24-Hour Trend) */}
      {aqiData.hourly.length > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                24-Hour Forecast & Inversion Dispersion Timing
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">
              💡 Tip: Schedule outdoor tasks during the midday dip (1–3 PM)
            </span>
          </div>

          <div
            className="flex items-end space-x-1.5 overflow-x-auto pb-2 pt-6 focus:outline-none"
            role="region"
            aria-label="24-Hour Air Quality Forecast Chart"
          >
            {aqiData.hourly.slice(0, 16).map((item, idx) => {
              const hourCategory = getAqiCategory(item.aqi);
              const heightPct = Math.min(100, Math.max(15, Math.round((item.aqi / 300) * 100)));
              const hourLabel = item.time.includes("T")
                ? item.time.split("T")[1]?.slice(0, 5) ?? `${idx}:00`
                : `${idx}:00`;

              return (
                <div
                  key={idx}
                  className="flex flex-col items-center flex-shrink-0 w-12 group cursor-pointer"
                  title={`${hourLabel}: AQI ${item.aqi} (${hourCategory.label}), PM2.5: ${item.pm25} µg/m³`}
                >
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                  <span className="text-[10px] text-slate-500 mt-1 font-mono">{hourLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Vulnerable Groups Guidance Tabs */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div
          role="tablist"
          aria-label="Guidance for Vulnerable Groups"
          className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/50 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "general"}
            onClick={() => setActiveTab("general")}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === "general"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-cyan-400 border-b-2 border-blue-600 dark:border-cyan-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Activity className="w-4 h-4" aria-hidden="true" />
            <span>General Public</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "children"}
            onClick={() => setActiveTab("children")}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === "children"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-cyan-400 border-b-2 border-blue-600 dark:border-cyan-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Baby className="w-4 h-4 text-pink-500" aria-hidden="true" />
            <span>Children</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "asthma"}
            onClick={() => setActiveTab("asthma")}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === "asthma"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-cyan-400 border-b-2 border-blue-600 dark:border-cyan-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <HeartPulse className="w-4 h-4 text-red-500" aria-hidden="true" />
            <span>Asthma & Respiratory</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "elderly"}
            onClick={() => setActiveTab("elderly")}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === "elderly"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-cyan-400 border-b-2 border-blue-600 dark:border-cyan-400"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <UserCheck className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <span>Seniors & Heart</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300">
          {activeTab === "general" && (
            <p className="leading-relaxed">{category.generalHealthAdvice}</p>
          )}
          {activeTab === "children" && (
            <div className="space-y-2">
              <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
                {category.vulnerableGuidance.children}
              </p>
              <p className="text-xs text-slate-500">
                Children have developing airways and breathe ~50% more air per pound of body weight than adults, increasing biological vulnerability during morning inversion spikes.
              </p>
            </div>
          )}
          {activeTab === "asthma" && (
            <div className="space-y-2">
              <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
                {category.vulnerableGuidance.asthma}
              </p>
              <p className="text-xs text-slate-500">
                Fine soot and NO2 trigger bronchospasms and airway hyperresponsiveness. Ensure quick-relief inhalers have active doses remaining and keep a HEPA filter running in the primary living space.
              </p>
            </div>
          )}
          {activeTab === "elderly" && (
            <div className="space-y-2">
              <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
                {category.vulnerableGuidance.elderly}
              </p>
              <p className="text-xs text-slate-500">
                Cardiovascular strain increases significantly when inhaling fine particles under cold conditions. Avoid morning outdoor walks when ambient cold smog triggers vasoconstriction.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
