import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";
import * as aiService from "@/lib/ai/service";

describe("POST /api/recommendations Route Handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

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
      body: "",
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Bad Request");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("should reject malformed JSON string with 400 Bad Request", async () => {
    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: "{ not valid json ...",
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.message).toContain("Malformed JSON");
  });

  it("should reject invalid schema payload with 400 Invalid Request Payload", async () => {
    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ profile: {} }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Invalid Request Payload");
    expect(json.details).toBeDefined();
  });

  it("should reject oversized request body with 413 Payload Too Large", async () => {
    const oversizedBody = JSON.stringify({
      ...validPayload,
      padding: "x".repeat(70000),
    });

    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: oversizedBody,
      headers: {
        "Content-Type": "application/json",
        "Content-Length": oversizedBody.length.toString(),
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(413);
    const json = await res.json();
    expect(json.error).toBe("Payload Too Large");
  });

  it("should return 429 when client rate limit is exceeded", async () => {
    const ip = "192.168.1.100";
    const requests = Array.from(
      { length: 32 },
      () =>
        new NextRequest("http://localhost:3000/api/recommendations", {
          method: "POST",
          body: JSON.stringify(validPayload),
          headers: {
            "Content-Type": "application/json",
            "X-Forwarded-For": ip,
          },
        })
    );

    let lastRes;
    for (const req of requests) {
      lastRes = await POST(req);
    }

    expect(lastRes).toBeDefined();
    expect(lastRes?.status).toBe(429);
    const json = await lastRes?.json();
    expect(json.error).toBe("Too Many Requests");
    expect(lastRes?.headers.get("Retry-After")).toBeDefined();
    expect(lastRes?.headers.get("Cache-Control")).toBe("no-store");
  });

  it("should return 200 with structured 3-category recommendations for valid input", async () => {
    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify(validPayload),
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "10.0.0.42",
      },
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

  it("should return 500 when recommendation service throws an unexpected exception", async () => {
    vi.spyOn(aiService, "getPersonalizedRecommendations").mockRejectedValue(
      new Error("Inference engine fatal crash")
    );

    const req = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify(validPayload),
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "10.0.0.99",
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error).toBe("Internal Server Error");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
