"use client";

import React, { useState } from "react";
import {
  Clock,
  CheckCircle2,
  Plus,
  Check,
  TrendingDown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { RecommendationItem } from "@/lib/ai/schemas";
import { DirectImpactBreakdown } from "./DirectImpactBreakdown";

interface RecommendationCardProps {
  item: RecommendationItem;
  isAdopted: boolean;
  onToggleHabit: (habitId: string) => void;
}

/**
 * Renders an individual recommendation card with action steps, habit adoption controls,
 * and expandable scientific impact breakdown.
 *
 * @param props Card properties including item data, adoption state, and toggle handler
 */
export function RecommendationCard({
  item,
  isAdopted,
  onToggleHabit,
}: RecommendationCardProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  return (
    <article
      className={`rounded-xl border transition-all ${
        isAdopted
          ? "border-emerald-400 dark:border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/20"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-700"
      } p-4 sm:p-5 shadow-sm`}
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {item.applicabilityTag}
            </span>
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
              {item.costEstimate}
            </span>
            <span className="text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-center space-x-1">
              <Clock className="w-3 h-3 inline" aria-hidden="true" />
              <span>{item.timeframe}</span>
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white pt-1">
            {item.title}
          </h3>
        </div>

        {/* Adopt Habit Toggle Button */}
        <button
          type="button"
          onClick={() => onToggleHabit(item.id)}
          className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex-shrink-0 ${
            isAdopted
              ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/30"
              : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
          }`}
          aria-pressed={isAdopted}
        >
          {isAdopted ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>In My Plan</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Adopt Habit</span>
            </>
          )}
        </button>
      </div>

      {/* Summary */}
      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-2 leading-relaxed">
        {item.summary}
      </p>

      {/* Action Steps */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
          Action Steps:
        </span>
        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 pl-1">
          {item.actionSteps.map((step, sIdx) => (
            <li key={sIdx} className="flex items-start space-x-2">
              <CheckCircle2
                className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 mt-0.5 flex-shrink-0"
                aria-hidden="true"
              />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Toggle Direct Impact Accordion */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline py-1"
          aria-expanded={isExpanded}
        >
          <span className="flex items-center space-x-1.5">
            <TrendingDown className="w-4 h-4" aria-hidden="true" />
            <span>Direct Impact Breakdown &amp; Mechanism</span>
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {isExpanded && <DirectImpactBreakdown directImpact={item.directImpact} />}
      </div>
    </article>
  );
}
