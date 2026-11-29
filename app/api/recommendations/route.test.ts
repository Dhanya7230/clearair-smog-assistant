import { describe, it, expect } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";

describe("POST /api/recommendations Route Handler", () => {
  const validPayload = {
    profile: {
      cityName: "New Delhi",
      latitude: 28.6139,
      longitude: 77.209,
      householdSize: 3,
      vulnerableMembers: ["children", "asthma_respiratory"],
      commuteMode: "drive_alone_petrol",
      cookingFuel: "natural_gas",
      ventilationSetup: "window_only",
      budgetTier: "diy_ultra_low_cost",
      homeType: "apartment_high_rise",
      heatingType: "gas_furnace",
    },
    aqiData: {
      aqi: 220,
      category: "very_unhealthy",
      categoryLabel: "Very Unhealthy",
      pm25: 170.5,
      pm10: 240.2,
      no2: 65.0,
      o3: 35.0,
      dominantPollutant: "PM2.5",
      locationName: "New Delhi",
      latitude: 28.6139,
      longitude: 77.209,
      timestamp: "2026-11-23T08:00:00Z",
      hourly: [],
    },
  };

  it("should reject empty body with 400 Bad Request", async () => {
    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({}),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Invalid Request Payload");
  });

  it("should return 200 with structured 3-category recommendations for valid input", async () => {
    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify(validPayload),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.lowEmissionRoutines.length).toBeGreaterThan(0);
    expect(json.iaqHacks.length).toBeGreaterThan(0);
    expect(json.sustainableAlternatives.length).toBeGreaterThan(0);
    expect(json.topPriorityAction).toBeDefined();

    // Verify Direct Impact structure
    const firstRoutine = json.lowEmissionRoutines[0];
    expect(firstRoutine.directImpact.personalHealth).toBeDefined();
    expect(firstRoutine.directImpact.communityEmission).toBeDefined();
    expect(firstRoutine.directImpact.whyItWorks).toBeDefined();
  });
});

