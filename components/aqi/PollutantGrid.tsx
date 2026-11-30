"use client";

import React from "react";
import { WHO_AIR_QUALITY_GUIDELINES_24H } from "@/lib/constants";

interface PollutantGridProps {
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
}

/**
 * Grid component rendering the 4 primary criteria air pollutants against WHO guidelines.
 */
export function PollutantGrid({ pm25, pm10, no2, o3 }: PollutantGridProps) {
  const pm25Ratio = Math.round((pm25 / WHO_AIR_QUALITY_GUIDELINES_24H.PM25_UG_M3) * 10) / 10;
  const pm10Ratio = Math.round((pm10 / WHO_AIR_QUALITY_GUIDELINES_24H.PM10_UG_M3) * 10) / 10;
  const no2Ratio = Math.round((no2 / WHO_AIR_QUALITY_GUIDELINES_24H.NO2_UG_M3) * 10) / 10;

  return (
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
            {Math.round(pm25)}
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">
              µg/m³
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">
          Fine combustion soot (alveolar penetration)
        </p>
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
            {Math.round(pm10)}
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">
              µg/m³
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">
          Coarse road dust &amp; resuspended particles
        </p>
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
            {Math.round(no2)}
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">
              µg/m³
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">
          Vehicle exhaust &amp; gas burner byproduct
        </p>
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
            {Math.round(o3)}
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 ml-1">
              µg/m³
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2">
          Photochemical smog oxidant
        </p>
      </div>
    </div>
  );
}
