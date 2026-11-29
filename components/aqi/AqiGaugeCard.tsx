"use client";

import React from "react";
import { AqiCategoryInfo } from "@/lib/domain/aqi-standards";

interface AqiGaugeCardProps {
  aqi: number;
  category: AqiCategoryInfo;
}

/**
 * Visual gauge displaying the calculated US Air Quality Index and description.
 */
export function AqiGaugeCard({ aqi, category }: AqiGaugeCardProps) {
  return (
    <div
      className={`lg:col-span-4 rounded-xl p-5 border ${category.borderColorClass} ${category.bgColorClass} flex flex-col justify-between`}
    >
      <div>
        <span className="text-xs font-semibold tracking-wider uppercase text-slate-700 dark:text-slate-300">
          US Air Quality Index (AQI)
        </span>
        <div className="flex items-baseline space-x-2 mt-2">
          <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            {aqi}
          </span>
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">/ 500</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-300 dark:border-slate-700">
        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
          {category.shortDescription}
        </p>
      </div>
    </div>
  );
}
