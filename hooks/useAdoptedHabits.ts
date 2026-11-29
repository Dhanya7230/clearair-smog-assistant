"use client";

import { useState, useEffect, useCallback } from "react";

const HABITS_STORAGE_KEY = "clearair_adopted_habits";

const DEFAULT_HABITS = [
  "shift-outdoor-exercise",
  "diy-corsi-rosenthal",
  "kitchen-exhaust-lid-cooking",
];

/**
 * Custom hook to manage user's adopted habits for the What-If impact simulator.
 *
 * @param onAnnounce Optional screen reader announcement callback
 * @returns Array of adopted habit IDs and toggle handler function
 */
export function useAdoptedHabits(onAnnounce?: (msg: string) => void) {
  const [adoptedHabitIds, setAdoptedHabitIds] = useState<string[]>(DEFAULT_HABITS);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(HABITS_STORAGE_KEY);
        if (stored) {
          setAdoptedHabitIds(JSON.parse(stored));
        }
      } catch {
        // Fallback to defaults
      }
    }
  }, []);

  const toggleHabit = useCallback(
    (habitId: string) => {
      setAdoptedHabitIds((prev) => {
        const exists = prev.includes(habitId);
        const updated = exists ? prev.filter((id) => id !== habitId) : [...prev, habitId];
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // Storage fallback
          }
        }
        if (onAnnounce) {
          onAnnounce(
            exists
              ? "Habit removed from your impact plan."
              : "Habit added to your impact plan. Simulator updated."
          );
        }
        return updated;
      });
    },
    [onAnnounce]
  );

  return {
    adoptedHabitIds,
    toggleHabit,
  };
}
