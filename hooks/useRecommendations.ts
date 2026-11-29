"use client";

import { useState, useCallback } from "react";
import { UserProfile, AqiData, RecommendationsResponse } from "@/lib/ai/schemas";

/**
 * Custom hook to generate and manage personalized AI recommendations.
 *
 * @param onAnnounce Optional screen reader announcement callback
 * @returns Recommendations state, loading status, and generation trigger function
 */
export function useRecommendations(onAnnounce?: (msg: string) => void) {
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadRecommendations = useCallback(
    async (currentProfile: UserProfile, currentAqi: AqiData): Promise<void> => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: currentProfile,
            aqiData: currentAqi,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as RecommendationsResponse;
          setRecommendations(data);
          if (onAnnounce) {
            onAnnounce("Personalized smog mitigation recommendations generated successfully.");
          }
        }
      } catch (err) {
        // Handled gracefully
      } finally {
        setIsLoading(false);
      }
    },
    [onAnnounce]
  );

  return {
    recommendations,
    isLoadingRecommendations: isLoading,
    loadRecommendations,
  };
}
