"use client";

import React from "react";
import { RecommendationItem } from "@/lib/ai/schemas";

interface DirectImpactBreakdownProps {
  directImpact: RecommendationItem["directImpact"];
}

/**
 * Renders the quantified personal health, community emission, and scientific mechanism breakdown
 * for a specific recommendation, satisfying Section 2.4 specifications.
 *
 * @param props Component properties containing direct impact metrics
 */
export function DirectImpactBreakdown({ directImpact }: DirectImpactBreakdownProps) {
  const { personalHealth, communityEmission, whyItWorks } = directImpact;

  return (
    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
      {/* Personal Health Impact */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-rose-800 dark:text-rose-400 uppercase tracking-wider text-[11px]">
            Personal Health Impact
          </span>
          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300">
            -{personalHealth.pm25ExposureReductionPct}% exposure
          </span>
        </div>
        <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
          Avoids ~{personalHealth.pm25InhaledDoseReductionUg} µg/day in PM2.5 inhalation dose.
        </p>
        <p className="text-slate-600 dark:text-slate-400 text-[11px]">
          {personalHealth.description}
        </p>
      </div>

      {/* Community / Emission Impact */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider text-[11px]">
            Community Emission Impact
          </span>
          {communityEmission.co2eReductionKg > 0 && (
            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
              -{communityEmission.co2eReductionKg} kg CO₂e
            </span>
          )}
        </div>
        <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
          {communityEmission.noxReductionGrams > 0
            ? `Mitigates ${communityEmission.noxReductionGrams}g NOx and ${communityEmission.pmReductionGrams}g PM.`
            : "Primary exposure avoidance with zero direct emissions."}
        </p>
        <p className="text-slate-600 dark:text-slate-400 text-[11px]">
          {communityEmission.description}
        </p>
      </div>

      {/* Why It Works (Evidence & Mechanism) */}
      <div className="md:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
          🔬 Why It Works (Mechanism):
        </span>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
          {whyItWorks}
        </p>
      </div>
    </div>
  );
}
