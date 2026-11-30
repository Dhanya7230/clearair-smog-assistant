"use client";

import React, { useState } from "react";
import {
  Calculator,
  Flame,
  Car,
  TreeDeciduous,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Cigarette,
  Share2,
} from "lucide-react";
import { CORE_HABITS, calculateCumulativeImpact } from "@/lib/domain/impact-calculator";

interface ImpactCalculatorProps {
  adoptedHabitIds: string[];
  onToggleHabit: (habitId: string) => void;
}

export function ImpactCalculator({ adoptedHabitIds, onToggleHabit }: ImpactCalculatorProps) {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  const impact = calculateCumulativeImpact(adoptedHabitIds, period);

  return (
    <section
      aria-labelledby="impact-calculator-heading"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <h2
            id="impact-calculator-heading"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2"
          >
            <Calculator className="w-5 h-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <span>Interactive &ldquo;What-If&rdquo; Impact Simulator</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Toggle routines and IAQ interventions below to simulate cumulative health & community
            emission savings.
          </p>
        </div>

        {/* Timeframe Selector (Daily / Weekly / Monthly) */}
        <div
          role="radiogroup"
          aria-label="Simulation Timeframe"
          className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700"
        >
          {(["daily", "weekly", "monthly"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all capitalize ${
                period === p
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Cumulative Impact Gauges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 my-6">
        {/* Personal Inhaled PM2.5 Avoided */}
        <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400">
            PM2.5 Inhalation Avoided
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-rose-950 dark:text-rose-200">
            {impact.totalPm25DoseReductionUg}
            <span className="text-xs font-semibold ml-1 text-rose-700 dark:text-rose-400">µg</span>
          </div>
          <span className="text-[11px] text-rose-800/80 dark:text-rose-400 mt-1 block">
            ~{impact.avgExposureReductionPct}% exposure reduction
          </span>
        </div>

        {/* CO2e Saved */}
        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
            CO₂e Emissions Prevented
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-emerald-950 dark:text-emerald-200">
            {impact.totalCo2eSavedKg}
            <span className="text-xs font-semibold ml-1 text-emerald-700 dark:text-emerald-400">
              kg
            </span>
          </div>
          <span className="text-[11px] text-emerald-800/80 dark:text-emerald-400 mt-1 block">
            Direct combustion mitigation
          </span>
        </div>

        {/* Local NOx Saved */}
        <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-400">
            Tailpipe & Flame NOₓ Cut
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-blue-950 dark:text-blue-200">
            {impact.totalNoxSavedGrams}
            <span className="text-xs font-semibold ml-1 text-blue-700 dark:text-blue-400">
              grams
            </span>
          </div>
          <span className="text-[11px] text-blue-800/80 dark:text-blue-400 mt-1 block">
            Stops ground-level smog formation
          </span>
        </div>

        {/* Direct PM Saved */}
        <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800 dark:text-purple-400">
            Source PM Eliminated
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-purple-950 dark:text-purple-200">
            {impact.totalPmSavedGrams}
            <span className="text-xs font-semibold ml-1 text-purple-700 dark:text-purple-400">
              grams
            </span>
          </div>
          <span className="text-[11px] text-purple-800/80 dark:text-purple-400 mt-1 block">
            From stoves, fireplaces & driving
          </span>
        </div>
      </div>

      {/* Epidemiological Equivalency Cards (Berkeley Earth & EPA models) */}
      <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white mb-6 shadow-md">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center space-x-1.5">
          <Sparkles className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          <span>Epidemiological & Environmental Equivalencies ({period}):</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <Cigarette className="w-5 h-5 mx-auto text-amber-400 mb-1" aria-hidden="true" />
            <div className="text-xl sm:text-2xl font-black text-white">
              {impact.cigaretteEquivalentsAvoided}
            </div>
            <span className="text-[10px] text-slate-300 block leading-tight">
              Cigarettes of PM2.5 Inhalation Avoided
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <Car className="w-5 h-5 mx-auto text-blue-400 mb-1" aria-hidden="true" />
            <div className="text-xl sm:text-2xl font-black text-white">{impact.carKmOffset}</div>
            <span className="text-[10px] text-slate-300 block leading-tight">
              Car Kilometers of Tailpipe Emissions Offset
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <TreeDeciduous className="w-5 h-5 mx-auto text-emerald-400 mb-1" aria-hidden="true" />
            <div className="text-xl sm:text-2xl font-black text-white">
              {impact.treeDaysEquivalent}
            </div>
            <span className="text-[10px] text-slate-300 block leading-tight">
              Tree-Days of CO₂ Sequestration
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <Clock className="w-5 h-5 mx-auto text-cyan-400 mb-1" aria-hidden="true" />
            <div className="text-xl sm:text-2xl font-black text-white">
              {impact.cleanAirHoursGained}
            </div>
            <span className="text-[10px] text-slate-300 block leading-tight">
              Hours of Clean Lungs Air Gained
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Habit Checklist */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
          Select Habits to Simulate Cumulative Impact:
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CORE_HABITS.map((habit) => {
            const isChecked = adoptedHabitIds.includes(habit.id);
            return (
              <div
                key={habit.id}
                className={`flex items-start space-x-3 p-3 rounded-xl border transition-all ${
                  isChecked
                    ? "bg-blue-50/60 dark:bg-blue-950/30 border-blue-400 dark:border-cyan-600"
                    : "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100"
                }`}
              >
                <input
                  id={`habit-${habit.id}`}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleHabit(habit.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor={`habit-${habit.id}`} className="space-y-0.5 cursor-pointer flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {habit.name}
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2">
                    {habit.description}
                  </div>
                  <div className="flex items-center space-x-3 pt-1 text-[10px] font-bold">
                    <span className="text-rose-800 dark:text-rose-300">
                      -{habit.dailyHealthReductionUg} µg/day dose
                    </span>
                    {habit.dailyCo2eSavedKg > 0 && (
                      <span className="text-emerald-800 dark:text-emerald-300">
                        -{habit.dailyCo2eSavedKg} kg CO₂/day
                      </span>
                    )}
                  </div>
                </label>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
