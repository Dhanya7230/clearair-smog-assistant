"use client";

import React, { useState } from "react";
import {
  X,
  Printer,
  Copy,
  Check,
  Share2,
  AlertTriangle,
  ShieldCheck,
  Wind,
  Calendar,
} from "lucide-react";
import { AqiData } from "@/lib/ai/schemas";
import { generateNeighborhoodCard } from "@/lib/domain/neighborhood-card";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface NeighborhoodActionCardModalProps {
  aqiData: AqiData | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Shareable, printable Neighborhood Action Card modal displaying local AQI,
 * top 3 community emissions actions, and household emergency safety checklist.
 *
 * @param props Modal open state, live AQI data, and close handler
 */
export function NeighborhoodActionCardModal({
  aqiData,
  isOpen,
  onClose,
}: NeighborhoodActionCardModalProps) {
  const [copied, setCopied] = useState(false);
  const containerRef = useFocusTrap(isOpen, onClose);

  if (!isOpen || !aqiData) return null;

  const cardData = generateNeighborhoodCard(aqiData);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cardData.shareableSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Modal Controls (No Print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-2">
            <Share2 className="w-4 h-4 text-cyan-600" aria-hidden="true" />
            <span>Community Action Hub &amp; Printable Card</span>
          </span>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors text-slate-800 dark:text-slate-200"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied Alert</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Alert Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Card</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Close action card modal"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Card Container */}
        <div id="printable-neighborhood-card" className="p-6 sm:p-8 space-y-6">
          {/* Card Title Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 border-slate-200 dark:border-slate-800 gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <Wind className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <h1
                  id="card-modal-title"
                  className="text-lg sm:text-xl font-black text-slate-900 dark:text-white"
                >
                  ClearAir Neighborhood Action Card
                </h1>
              </div>
              <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                <span>
                  Location: <strong>{cardData.locationName}</strong>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 inline" aria-hidden="true" />
                  <span>{cardData.generatedDate}</span>
                </span>
              </div>
            </div>

            {/* AQI Badge */}
            <div className="flex items-center space-x-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Current AQI
                </span>
                <span className="text-3xl font-black text-slate-900 dark:text-white leading-none">
                  {cardData.aqiValue}
                </span>
              </div>
              <div className="text-xs font-bold px-2.5 py-1 rounded-md bg-rose-100 text-rose-900 border border-rose-300">
                {cardData.categoryLabel}
              </div>
            </div>
          </div>

          {/* Health Warning Guidance */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
            <span className="font-bold">Summary Health Directive: </span>
            {cardData.summaryGuidance}
          </div>

          {/* Top 3 Community Actions */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Top 3 High-Impact Community Actions</span>
            </h2>
            <div className="space-y-3">
              {cardData.top3CommunityActions.map((action, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {action.title}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-400">
                      {action.targetEmissionImpact}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {action.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Indoor Safety Steps */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600" aria-hidden="true" />
              <span>Emergency Household Air Safety Checklist</span>
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {cardData.emergencyIndoorChecklist.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start space-x-2 p-2 rounded-lg bg-slate-100 dark:bg-slate-800"
                >
                  <span className="text-blue-600 font-bold">✓</span>
                  <div>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.task}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Target: {item.targetGroup}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Card Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between text-[11px] text-slate-500 gap-2">
            <span>Official Resource: {cardData.hotlineOrResource}</span>
            <span className="italic">ClearAir — Community Resilience Initiative</span>
          </div>
        </div>
      </div>
    </div>
  );
}
