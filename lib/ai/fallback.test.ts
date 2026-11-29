import { describe, it, expect } from "vitest";
import { generateDeterministicRecommendations } from "./fallback";
import { RecommendationsResponseSchema, UserProfile, AqiData } from "./schemas";

describe("Deterministic Recommendation Fallback Engine (lib/ai/fallback.ts)", () => {
  const baseProfile: UserProfile = {
    cityName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    householdSize: 4,
    vulnerableMembers: ["children", "asthma_respiratory"],
    commuteMode: "drive_alone_petrol",
    cookingFuel: "natural_gas",
    ventilationSetup: "window_only",
    budgetTier: "diy_ultra_low_cost",
    homeType: "apartment_high_rise",
    heatingType: "gas_furnace",
  };

  const highSmogAqi: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 310,
    category: "hazardous",
    categoryLabel: "Hazardous (Tier 6)",
    pm25: 185,
    pm10: 290,
    no2: 85,
    o3: 45,
    dominantPollutant: "pm25",
    timestamp: new Date().toISOString(),
    hourly: [],
  };

  it("generates schema-valid recommendations for severe smog conditions", () => {
    const result = generateDeterministicRecommendations(baseProfile, highSmogAqi);

    const parseResult = RecommendationsResponseSchema.safeParse(result);
    expect(parseResult.success).toBe(true);

    expect(result.source).toBe("deterministic_fallback");
    expect(result.lowEmissionRoutines.length).toBeGreaterThan(0);
    expect(result.iaqHacks.length).toBeGreaterThan(0);
    expect(result.sustainableAlternatives.length).toBeGreaterThan(0);
    expect(result.topPriorityAction).toBeTruthy();
    expect(result.profileSummary).toContain("New Delhi");
  });

  it("tailors IAQ hacks to DIY ultra-low-cost budget with Corsi-Rosenthal unit", () => {
    const result = generateDeterministicRecommendations(baseProfile, highSmogAqi);

    const corsiHack = result.iaqHacks.find((h) => h.id === "iaq-corsi-rosenthal-box");
    expect(corsiHack).toBeDefined();
    expect(corsiHack?.title).toContain("Corsi-Rosenthal");
    expect(corsiHack?.costEstimate).toContain("$");
  });

  it("adapts commute swaps when user commutes alone by car", () => {
    const result = generateDeterministicRecommendations(baseProfile, highSmogAqi);

    const commuteSwap = result.lowEmissionRoutines.find(
      (r) => r.id === "routine-commute-swap"
    );
    expect(commuteSwap).toBeDefined();
    expect(commuteSwap?.directImpact.communityEmission.co2eReductionKg).toBeGreaterThan(0);
  });

  it("handles moderate AQI (< 100) conditions appropriately", () => {
    const moderateAqi: AqiData = {
      ...highSmogAqi,
      aqi: 75,
      category: "moderate",
      categoryLabel: "Moderate (Tier 2)",
      pm25: 22,
    };

    const result = generateDeterministicRecommendations(
      { ...baseProfile, budgetTier: "commercial_premium" },
      moderateAqi
    );

    expect(result.lowEmissionRoutines[0]?.id).toBe("routine-moderate-schedule");
  });
});
