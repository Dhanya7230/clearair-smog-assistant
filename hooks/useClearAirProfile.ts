"use client";

import { useState, useEffect, useCallback } from "react";
import { UserProfile } from "@/lib/ai/schemas";
import { DEFAULT_USER_PROFILE } from "@/lib/constants";

const STORAGE_KEY = "clearair_profile";

/**
 * Custom hook to manage user household profile state and localStorage persistence.
 *
 * @returns State and updater handlers for user profile
 */
export function useClearAirProfile() {
  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_USER_PROFILE,
    vulnerableMembers: [...DEFAULT_USER_PROFILE.vulnerableMembers],
  });
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setProfile((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // Fallback to default
      } finally {
        setIsInitialized(true);
      }
    }
  }, []);

  const updateProfile = useCallback((updated: UserProfile) => {
    setProfile(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Safe storage fallback
      }
    }
  }, []);

  return {
    profile,
    updateProfile,
    isInitialized,
  };
}
