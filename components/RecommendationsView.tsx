"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  Leaf,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Check,
  TrendingDown,
} from "lucide-react";
import {
  RecommendationsResponse,
  RecommendationItem,
  RecommendationCategory,
} from "@/lib/ai/schemas";

interface RecommendationsViewProps {
  recommendations: RecommendationsResponse | null;
  isLoading: boolean;
  adoptedHabitIds: string[];
  onToggleHabit: (habitId: string) => void;
}

export function RecommendationsView({
  recommendations,
  isLoading,
  adoptedHabitIds,
  onToggleHabit,
}: RecommendationsViewProps) {
  const [activeCategory, setActiveCategory] = useState<RecommendationCategory>(
    "low_emission_routine"
  );
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  if (isLoading || !recommendations) {
    return (
      <section
        aria-label="Generating personalized recommendations"
        className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm animate-pulse"
      >
        <div className="h-6 w-64 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
        <div className="space-y-4">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </section>
    );
  }

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const currentItems: RecommendationItem[] =
    activeCategory === "low_emission_routine"
      ? recommendations.lowEmissionRoutines
      : activeCategory === "iaq_hack"
      ? recommendations.iaqHacks
      : recommendations.sustainableAlternatives;

  return (
    <section
      aria-labelledby="recommendations-heading"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h2
              id="recommendations-heading"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2"
            >
              <Sparkles className="w-5 h-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>Personalized Action Engine</span>
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-cyan-300">
              {recommendations.source === "gemini" ? "Gemini 1.5 Flash AI" : "Calibrated Rule Engine"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Targeted for: {recommendations.profileSummary}
          </p>
        </div>

        {/* Priority Banner Summary */}
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs text-amber-900 dark:text-amber-200 max-w-md">
          <span className="font-bold block">Top Priority Immediate Action:</span>
          <span className="text-[11px] leading-tight block mt-0.5">
            {recommendations.topPriorityAction}
          </span>
        </div>
      </div>

      {/* Category Tabs (Section 2.3: 3 distinct tailored categories) */}
      <div
        role="tablist"
        aria-label="Recommendation Categories"
        className="flex border-b border-slate-200 dark:border-slate-800 mt-5 space-x-2 sm:space-x-4 overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "low_emission_routine"}
          onClick={() => setActiveCategory("low_emission_routine")}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-all border-b-2 flex items-center space-x-2 ${
            activeCategory === "low_emission_routine"
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>Low-Emission Daily Routines</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
            {recommendations.lowEmissionRoutines.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "iaq_hack"}
          onClick={() => setActiveCategory("iaq_hack")}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-all border-b-2 flex items-center space-x-2 ${
            activeCategory === "iaq_hack"
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Indoor Air Quality (IAQ) Hacks</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
            {recommendations.iaqHacks.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "sustainable_alternative"}
          onClick={() => setActiveCategory("sustainable_alternative")}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-all border-b-2 flex items-center space-x-2 ${
            activeCategory === "sustainable_alternative"
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Leaf className="w-4 h-4" aria-hidden="true" />
          <span>Sustainable Alternatives</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
            {recommendations.sustainableAlternatives.length}
          </span>
        </button>
      </div>

      {/* Recommendations Cards List */}
      <div className="mt-6 space-y-5">
        {currentItems.map((item) => {
          const isExpanded = expandedItems[item.id] ?? true; // Default expanded for direct impact visibility
          const isAdopted = adoptedHabitIds.includes(item.id);

          return (
            <article
              key={item.id}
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
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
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

                {/* Adopt Habit Toggle */}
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
                  onClick={() => toggleExpand(item.id)}
                  className="w-full flex items-center justify-between text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline py-1"
                  aria-expanded={isExpanded}
                >
                  <span className="flex items-center space-x-1.5">
                    <TrendingDown className="w-4 h-4" aria-hidden="true" />
                    <span>Direct Impact Breakdown & Mechanism</span>
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                {/* Mandated Section 2.4 Breakdown */}
                {isExpanded && (
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
                    {/* Personal Health Impact */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[11px]">
                          Personal Health Impact
                        </span>
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300">
                          -{item.directImpact.personalHealth.pm25ExposureReductionPct}% exposure
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        Avoids ~{item.directImpact.personalHealth.pm25InhaledDoseReductionUg} µg/day in PM2.5 inhalation dose.
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                        {item.directImpact.personalHealth.description}
                      </p>
                    </div>

                    {/* Community / Emission Impact */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[11px]">
                          Community Emission Impact
                        </span>
                        {item.directImpact.communityEmission.co2eReductionKg > 0 && (
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                            -{item.directImpact.communityEmission.co2eReductionKg} kg CO₂e
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        {item.directImpact.communityEmission.noxReductionGrams > 0
                          ? `Mitigates ${item.directImpact.communityEmission.noxReductionGrams}g NOx and ${item.directImpact.communityEmission.pmReductionGrams}g PM.`
                          : "Primary exposure avoidance with zero direct emissions."}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                        {item.directImpact.communityEmission.description}
                      </p>
                    </div>

                    {/* Why It Works (Evidence & Mechanism) */}
                    <div className="md:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        🔬 Why It Works (Mechanism):
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                        {item.directImpact.whyItWorks}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
