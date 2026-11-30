"use client";

import React from "react";
import { X, BookOpen } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * About & Scientific Basis Modal providing peer-reviewed epidemiological context
 * for translational metrics like Berkeley Earth cigarette equivalence and WHO thresholds.
 *
 * @param props Modal open state and close trigger handler
 */
export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const containerRef = useFocusTrap(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            <h2 id="about-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Scientific Basis &amp; Epidemiological Standards
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">
              1. Berkeley Earth PM2.5 Cigarette Equivalence Rule
            </h3>
            <p>
              Inhaling 22 µg/m³ of ambient PM2.5 over a 24-hour period delivers a systemic
              particulate dose approximately equivalent to smoking 1 cigarette (Muller &amp; Rohde,
              Berkeley Earth). ClearAir quantifies your personal habit savings using this
              peer-reviewed translational metric.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">
              2. Diurnal Boundary Layer &amp; Inversion Physics
            </h3>
            <p>
              Winter nocturnal radiation inversions trap vehicle exhaust and heating smoke within
              50–150 meters of the surface. Daytime solar heating expands the mixing layer by early
              afternoon, causing a 40–60% natural dilution in surface particulate density.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">
              3. Corsi-Rosenthal Box Filtration Dynamics
            </h3>
            <p>
              Developed by environmental engineers Dr. Richard Corsi and Jim Rosenthal, a cube of 4
              MERV-13 filters paired with a 20&quot; box fan achieves 400–600 CFM clean air delivery
              rate (CADR) for under $45, matching commercial HEPA units costing over $500.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">
              4. WHO 2021 Global Air Quality Guidelines
            </h3>
            <p>
              The World Health Organization (WHO) benchmarks safe 24-hour PM2.5 exposure at 15
              µg/m³, PM10 at 45 µg/m³, and NO2 at 25 µg/m³. ClearAir measures real-time exposure
              multiples against these health criteria.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
