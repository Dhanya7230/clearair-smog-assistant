"use client";

import { useState, useCallback } from "react";
import { AqiData } from "@/lib/ai/schemas";

/**
 * Custom hook to load and manage live air quality index data.
 *
 * @param onAnnounce Optional screen reader announcement callback
 * @returns AQI data, loading flag, and fetch handler
 */
export function useAqiData(onAnnounce?: (msg: string) => void) {
  const [aqiData, setAqiData] = useState<AqiData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadAqi = useCallback(
    async (lat: number, lon: number, cityName: string): Promise<AqiData | null> => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/aqi?lat=${lat}&lon=${lon}&name=${encodeURIComponent(cityName)}`
        );
        if (res.ok) {
          const data = (await res.json()) as AqiData;
          setAqiData(data);
          if (onAnnounce) {
            onAnnounce(
              `Air quality data updated for ${data.locationName}. Current AQI is ${data.aqi}, ${data.categoryLabel}.`
            );
          }
          return data;
        }
      } catch (err) {
        // Fallback or error handled gracefully
      } finally {
        setIsLoading(false);
      }
      return null;
    },
    [onAnnounce]
  );

  return {
    aqiData,
    isLoadingAqi: isLoading,
    loadAqi,
  };
}
