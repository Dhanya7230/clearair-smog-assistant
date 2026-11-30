"use client";

import React, { useState } from "react";
import { Activity, Baby, HeartPulse, UserCheck } from "lucide-react";
import { AqiCategoryInfo } from "@/lib/domain/aqi-standards";

interface VulnerableGuidanceTabsProps {
  category: AqiCategoryInfo;
}

type TabKey = "general" | "children" | "asthma" | "elderly";

/**
 * Interactive tabs presenting plain-language health directives for vulnerable populations.
 */
export function VulnerableGuidanceTabs({ category }: VulnerableGuidanceTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("general");

  return (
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
          <span>Asthma &amp; Respiratory</span>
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
          <span>Seniors &amp; Heart</span>
        </button>
      </div>

      <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300">
        {activeTab === "general" && (
          <p className="leading-relaxed">{category.generalHealthAdvice}</p>
        )}
        {activeTab === "children" && (
          <div className="space-y-2">
            <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
              {category.vulnerableGuidance.children}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Children breathe ~50% more air per pound of body weight, increasing vulnerability to
              winter morning smog.
            </p>
          </div>
        )}
        {activeTab === "asthma" && (
          <div className="space-y-2">
            <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
              {category.vulnerableGuidance.asthma}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Fine soot triggers bronchospasms. Ensure quick-relief inhalers have active doses and
              run indoor HEPA filtration.
            </p>
          </div>
        )}
        {activeTab === "elderly" && (
          <div className="space-y-2">
            <p className="leading-relaxed font-medium text-slate-900 dark:text-white">
              {category.vulnerableGuidance.elderly}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Cardiovascular strain increases significantly when inhaling fine particles under cold
              inversion conditions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
