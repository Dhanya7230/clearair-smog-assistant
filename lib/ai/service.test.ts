import { describe, it, expect, vi, beforeEach } from "vitest";
import { getRecommendationCacheKey, getPersonalizedRecommendations } from "./service";
import { UserProfile, AqiData } from "./schemas";
import * as geminiModule from "./gemini";

describe("AI Recommendation Service (lib/ai/service.ts)", () => {
  const profile: UserProfile = {
    cityName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    householdSize: 3,
    vulnerableMembers: ["children"],
    commuteMode: "active_walking_cycling",
    cookingFuel: "electric_induction",
    ventilationSetup: "dedicated_exhaust_hood",
    budgetTier: "moderate",
    homeType: "apartment_high_rise",
    heatingType: "gas_furnace",
  };

  const aqiData: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 180,
    category: "unhealthy",
    categoryLabel: "Unhealthy (Tier 4)",
    pm25: 95,
    pm10: 160,
    no2: 40,
    o3: 25,
    dominantPollutant: "pm25",
    timestamp: new Date().toISOString(),
    hourly: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("generates deterministic cache keys based on profile factors and AQI tier", () => {
    const key1 = getRecommendationCacheKey(profile, aqiData);
    const key2 = getRecommendationCacheKey(profile, aqiData);

    expect(key1).toBe(key2);
    expect(key1).toContain("28.6");
    expect(key1).toContain("77.2");
  });

  it("falls back to deterministic engine when GEMINI_API_KEY is unset", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const result = await getPersonalizedRecommendations(profile, aqiData);

    expect(result).toBeDefined();
    expect(result.source).toBe("deterministic_fallback");
    expect(result.lowEmissionRoutines.length).toBeGreaterThan(0);

    process.env.GEMINI_API_KEY = originalKey;
  });

  it("falls back gracefully to deterministic engine when Gemini API fails", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "mock_key";

    vi.spyOn(geminiModule, "callGeminiRecommendations").mockRejectedValue(
      new Error("Gemini quota exceeded")
    );

    const result = await getPersonalizedRecommendations(
      { ...profile, cityName: "Kanpur", latitude: 26.4499, longitude: 80.3319 },
      aqiData
    );

    expect(result).toBeDefined();
    expect(result.source).toBe("deterministic_fallback");

    process.env.GEMINI_API_KEY = originalKey;
  });
});
