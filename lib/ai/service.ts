/**
 * Unified Recommendation Service
 * Handles caching identical profile + AQI tier requests to conserve tokens,
 * calls Gemini LLM when available, and falls back to deterministic engine gracefully.
 */

import {
  UserProfile,
  AqiData,
  RecommendationsResponse,
} from "./schemas";
import { callGeminiRecommendations } from "./gemini";
import { generateDeterministicRecommendations } from "./fallback";

interface RecommendationsCacheEntry {
  data: RecommendationsResponse;
  expiresAt: number;
}

const recommendationsCache = new Map<string, RecommendationsCacheEntry>();
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

/**
 * Generate a cache key combining profile factors and AQI risk tier
 */
function getRecommendationCacheKey(profile: UserProfile, aqiData: AqiData): string {
  const roundedLat = profile.latitude.toFixed(1);
  const roundedLon = profile.longitude.toFixed(1);
  const aqiTier = aqiData.category;
  const budget = profile.budgetTier;
  const commute = profile.commuteMode;
  const cooking = profile.cookingFuel;
  const vulnerable = [...profile.vulnerableMembers].sort().join("-");

  return `${roundedLat}_${roundedLon}_${aqiTier}_${budget}_${commute}_${cooking}_${vulnerable}`;
}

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

  // Attempt Gemini API if key is present
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0) {
    try {
      const geminiResult = await callGeminiRecommendations(profile, aqiData);
      recommendationsCache.set(cacheKey, {
        data: geminiResult,
        expiresAt: now + CACHE_TTL_MS,
      });
      return geminiResult;
    } catch (err) {
      console.warn("Gemini LLM call failed or timed out. Falling back to deterministic engine:", err);
    }
  }

  // Fallback engine: deterministic, high-accuracy, zero external latency
  const fallbackResult = generateDeterministicRecommendations(profile, aqiData);
  recommendationsCache.set(cacheKey, {
    data: fallbackResult,
    expiresAt: now + CACHE_TTL_MS,
  });

  return fallbackResult;
}

