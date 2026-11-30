import { describe, it, expect, vi, beforeEach } from "vitest";
import { callGeminiRecommendations } from "./gemini";
import { UserProfile, AqiData } from "./schemas";
import { GoogleGenerativeAI } from "@google/generative-ai";

vi.mock("@google/generative-ai");

describe("Gemini AI Client (lib/ai/gemini.ts)", () => {
  const originalEnv = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const profile: UserProfile = {
    cityName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    householdSize: 3,
    vulnerableMembers: ["children"],
    commuteMode: "drive_alone_petrol",
    cookingFuel: "natural_gas",
    ventilationSetup: "window_only",
    budgetTier: "diy_ultra_low_cost",
    homeType: "apartment_high_rise",
    heatingType: "gas_furnace",
  };

  const aqiData: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 220,
    category: "very_unhealthy",
    categoryLabel: "Very Unhealthy",
    pm25: 170,
    pm10: 240,
    no2: 65,
    o3: 35,
    dominantPollutant: "PM2.5",
    timestamp: new Date().toISOString(),
    hourly: [],
  };

  it("throws clear error when GEMINI_API_KEY is absent", async () => {
    delete process.env.GEMINI_API_KEY;
    await expect(callGeminiRecommendations(profile, aqiData)).rejects.toThrow(
      "GEMINI_API_KEY is not configured"
    );
    process.env.GEMINI_API_KEY = originalEnv;
  });

  it("parses and validates structured response when Gemini succeeds", async () => {
    process.env.GEMINI_API_KEY = "test_key_123";

    const mockResponse = {
      generatedAt: new Date().toISOString(),
      source: "gemini",
      profileSummary: "New Delhi - 3 members",
      currentRiskLevel: "Very Unhealthy",
      topPriorityAction: "Run HEPA filters immediately.",
      communityActionAlert: "High smog advisory active.",
      lowEmissionRoutines: [
        {
          id: "routine-1",
          title: "Shift outdoor exercise",
          category: "low_emission_routine",
          summary: "Exercise in afternoon",
          actionSteps: ["Wait till 1pm"],
          timeframe: "Daily",
          costEstimate: "Zero Cost",
          applicabilityTag: "Urgent",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 50,
              pm25InhaledDoseReductionUg: 30,
              description: "Reduces peak morning lung deposition",
            },
            communityEmission: {
              co2eReductionKg: 0,
              noxReductionGrams: 0,
              pmReductionGrams: 0,
              description: "Personal exposure reduction",
            },
            whyItWorks: "Thermal inversions disperse in afternoon sunlight.",
          },
        },
      ],
      iaqHacks: [
        {
          id: "iaq-1",
          title: "Build Corsi-Rosenthal unit",
          category: "iaq_hack",
          summary: "Use MERV-13 filters",
          actionSteps: ["Tape 4 filters to box fan"],
          timeframe: "1 hour",
          costEstimate: "$$ ($25-$100)",
          applicabilityTag: "High CADR",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 70,
              pm25InhaledDoseReductionUg: 60,
              description: "High CADR particulate scrub",
            },
            communityEmission: {
              co2eReductionKg: 0,
              noxReductionGrams: 0,
              pmReductionGrams: 0,
              description: "Zero direct emissions",
            },
            whyItWorks: "MERV-13 media captures sub-micron aerosol mass.",
          },
        },
      ],
      sustainableAlternatives: [
        {
          id: "alt-1",
          title: "Induction cooking",
          category: "sustainable_alternative",
          summary: "Eliminate gas combustion",
          actionSteps: ["Use induction cooktop"],
          timeframe: "Ongoing",
          costEstimate: "$$ ($25-$100)",
          applicabilityTag: "Zero Indoor Flame",
          directImpact: {
            personalHealth: {
              pm25ExposureReductionPct: 60,
              pm25InhaledDoseReductionUg: 20,
              description: "Eliminates indoor nitrogen dioxide spikes",
            },
            communityEmission: {
              co2eReductionKg: 1.5,
              noxReductionGrams: 10,
              pmReductionGrams: 2,
              description: "Avoids gas burner emissions",
            },
            whyItWorks: "Magnetic induction produces zero combustion byproducts.",
          },
        },
      ],
    };

    const mockGenerateContent = vi.fn().mockResolvedValue({
      response: {
        text: () => JSON.stringify(mockResponse),
      },
    });

    vi.mocked(GoogleGenerativeAI).mockImplementation(() => ({
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: mockGenerateContent,
      }),
    } as unknown as GoogleGenerativeAI));

    const result = await callGeminiRecommendations(profile, aqiData);
    expect(result.source).toBe("gemini");
    expect(result.lowEmissionRoutines.length).toBe(1);

    process.env.GEMINI_API_KEY = originalEnv;
  });
});
