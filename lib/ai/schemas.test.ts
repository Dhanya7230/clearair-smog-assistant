import { describe, it, expect } from "vitest";
import {
  UserProfileSchema,
  AqiDataSchema,
  RecommendationsRequestSchema,
  RecommendationsResponseSchema,
} from "./schemas";

describe("Zod Validation Schemas", () => {
  it("should validate a valid UserProfile and apply defaults", () => {
    const valid = {
      cityName: "London",
      latitude: 51.5074,
      longitude: -0.1278,
      householdSize: 4,
      vulnerableMembers: ["children"],
    };

    const parsed = UserProfileSchema.parse(valid);
    expect(parsed.cityName).toBe("London");
    expect(parsed.commuteMode).toBe("drive_alone_petrol"); // default
    expect(parsed.budgetTier).toBe("diy_ultra_low_cost"); // default
  });

  it("should reject invalid latitude or householdSize", () => {
    const invalid = {
      cityName: "Invalid",
      latitude: 105.0, // Invalid lat > 90
      longitude: 0,
      householdSize: 0, // Invalid size < 1
    };

    const result = UserProfileSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("should validate AqiDataSchema and reject negative pollutant values", () => {
    const validAqi = {
      aqi: 145,
      category: "unhealthy_sensitive" as const,
      categoryLabel: "Unhealthy for Sensitive Groups",
      pm25: 53.2,
      pm10: 89.1,
      no2: 32.0,
      o3: 15.0,
      dominantPollutant: "PM2.5",
      locationName: "Salt Lake City",
      latitude: 40.7608,
      longitude: -111.891,
      timestamp: "2026-11-23T08:00:00Z",
      hourly: [],
    };

    expect(AqiDataSchema.parse(validAqi)).toBeDefined();

    const invalidAqi = { ...validAqi, pm25: -10 };
    expect(AqiDataSchema.safeParse(invalidAqi).success).toBe(false);
  });

  it("should validate complete RecommendationsResponseSchema", () => {
    const validResponse = {
      generatedAt: new Date().toISOString(),
      source: "gemini" as const,
      profileSummary: "3-person household",
      currentRiskLevel: "Unhealthy (AQI 175)",
      topPriorityAction: "Run indoor HEPA purifier immediately.",
      communityActionAlert: "High smog advisory active.",
      lowEmissionRoutines: [
        {
          id: "r1",
          title: "Afternoon Walk Shift",
          category: "low_emission_routine" as const,
          summary: "Move walk to 2 PM.",
          actionSteps: ["Check AQI", "Walk at 2 PM"],
          timeframe: "Daily",
          costEstimate: "Zero Cost" as const,
          applicabilityTag: "Timing",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 50,
              pm25InhaledDoseReductionUg: 30,
              description: "Reduced peak inhalation.",
            },
            communityEmission: {
              co2eReductionKg: 0,
              noxReductionGrams: 0,
              pmReductionGrams: 0,
              description: "Exposure reduction.",
            },
            whyItWorks: "Solar radiation dissolves surface thermal inversion.",
          },
        },
      ],
      iaqHacks: [
        {
          id: "h1",
          title: "Corsi-Rosenthal Box",
          category: "iaq_hack" as const,
          summary: "Build DIY air cleaner.",
          actionSteps: ["Buy 4 MERV-13 filters", "Tape to box fan"],
          timeframe: "Immediate",
          costEstimate: "$$ ($25-$100)" as const,
          applicabilityTag: "DIY Purifier",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 80,
              pm25InhaledDoseReductionUg: 50,
              description: "High CADR filtration.",
            },
            communityEmission: {
              co2eReductionKg: 0,
              noxReductionGrams: 0,
              pmReductionGrams: 0,
              description: "Low power draw.",
            },
            whyItWorks: "Large MERV-13 filter surface area achieves high clean air delivery rate.",
          },
        },
      ],
      sustainableAlternatives: [
        {
          id: "s1",
          title: "Induction Cooking",
          category: "sustainable_alternative" as const,
          summary: "Switch from gas to electric induction.",
          actionSteps: ["Plug in portable induction unit"],
          timeframe: "Daily",
          costEstimate: "$$ ($25-$100)" as const,
          applicabilityTag: "Electrification",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 40,
              pm25InhaledDoseReductionUg: 20,
              description: "Eliminates gas NO2.",
            },
            communityEmission: {
              co2eReductionKg: 1,
              noxReductionGrams: 5,
              pmReductionGrams: 0.1,
              description: "Zero combustion.",
            },
            whyItWorks:
              "Induction heats cookware electromagnetically with zero gas combustion byproducts.",
          },
        },
      ],
    };

    expect(RecommendationsResponseSchema.parse(validResponse)).toBeDefined();
  });
});
