/**
 * Unified Recommendation Service
 * Handles caching identical profile + AQI tier requests to conserve tokens,
 * calls Gemini LLM when available, and falls back to deterministic engine gracefully.
 */

import { UserProfile, AqiData, RecommendationsResponse } from "./schemas";
import { callGeminiRecommendations } from "./gemini";
import { generateDeterministicRecommendations } from "./fallback";
import { CACHE_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

interface RecommendationsCacheEntry {
  data: RecommendationsResponse;
  expiresAt: number;
}

const recommendationsCache = new Map<string, RecommendationsCacheEntry>();

/**
 * Generate a cache key combining profile factors and AQI risk tier.
 *
 * @param profile User profile preferences
 * @param aqiData Current air quality metrics
 * @returns Deterministic cache key string
 */
export function getRecommendationCacheKey(profile: UserProfile, aqiData: AqiData): string {
  const roundedLat = profile.latitude.toFixed(1);
  const roundedLon = profile.longitude.toFixed(1);
  const aqiTier = aqiData.category;
  const budget = profile.budgetTier;
  const commute = profile.commuteMode;
  const cooking = profile.cookingFuel;
  const vulnerable = [...profile.vulnerableMembers].sort().join("-");

  return `${roundedLat}_${roundedLon}_${aqiTier}_${budget}_${commute}_${cooking}_${vulnerable}`;
}

/**
 * Retrieves personalized recommendations by attempting Gemini AI with deterministic fallback.
 *
 * @param profile User profile configuration
 * @param aqiData Current ambient AQI metrics
 * @returns Structured RecommendationsResponse
 */
export async function getPersonalizedRecommendations(
  profile: UserProfile,
  aqiData: AqiData
): Promise<RecommendationsResponse> {
  const cacheKey = getRecommendationCacheKey(profile, aqiData);
  const now = Date.now();

  const cached = recommendationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0) {
    try {
      const geminiResult = await callGeminiRecommendations(profile, aqiData);
      recommendationsCache.set(cacheKey, {
        data: geminiResult,
        expiresAt: now + CACHE_CONFIG.RECOMMENDATIONS_TTL_MS,
      });
      return geminiResult;
    } catch (err) {
      logger.warn(
        "Gemini call timed out or failed. Activating deterministic fallback engine.",
        "RecommendationService"
      );
    }
  }

  const fallbackResult = generateDeterministicRecommendations(profile, aqiData);
  recommendationsCache.set(cacheKey, {
    data: fallbackResult,
    expiresAt: now + CACHE_CONFIG.RECOMMENDATIONS_TTL_MS,
  });

  return fallbackResult;
}
