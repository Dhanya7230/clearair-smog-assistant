"use client";

import React from "react";
import { Wind, ShieldAlert, Sparkles, FileText, Info } from "lucide-react";
import { AqiData } from "@/lib/ai/schemas";
import { getAqiCategory } from "@/lib/domain/aqi-standards";

interface NavbarProps {
  aqiData: AqiData | null;
  onOpenCard: () => void;
  onOpenInfo: () => void;
}

export function Navbar({ aqiData, onOpenCard, onOpenInfo }: NavbarProps) {
  const categoryInfo = aqiData ? getAqiCategory(aqiData.aqi) : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Wind className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Clear<span className="text-cyan-600 dark:text-cyan-400">Air</span>
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800">
                Winter Smog AI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              Evidence-Based Urban Pollution & IAQ Assistant
            </p>
          </div>
        </div>

        {/* Live Status Chip & Actions */}
        <div className="flex items-center space-x-3">
          {aqiData && categoryInfo && (
            <div
              className={`hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${categoryInfo.borderColorClass} ${categoryInfo.bgColorClass} ${categoryInfo.textColorClass}`}
              role="status"
              aria-label={`Current air quality in ${aqiData.locationName}: ${aqiData.aqi} ${categoryInfo.label}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full animate-pulse"
                style={{ backgroundColor: categoryInfo.colorHex }}
                aria-hidden="true"
              />
              <span>
                {aqiData.locationName}: <strong>AQI {aqiData.aqi}</strong> ({categoryInfo.label})
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <button
            type="button"
            onClick={onOpenCard}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors border border-slate-300 dark:border-slate-700"
            aria-label="Open printable Neighborhood Action Card"
          >
            <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <span>Action Card</span>
          </button>

          <button
            type="button"
            onClick={onOpenInfo}
            className="inline-flex items-center p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="About ClearAir & Epidemiological Standards"
            title="Evidence & Impact Standards"
          >
            <Info className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

