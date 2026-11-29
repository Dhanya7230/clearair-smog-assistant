import { describe, it, expect } from "vitest";
import { generateNeighborhoodCard } from "./neighborhood-card";
import { AqiData } from "@/lib/ai/schemas";

describe("Neighborhood Action Card Generation", () => {
  const sampleAqi: AqiData = {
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
  };

  it("should generate high-severity actions for severe AQI", () => {
    const card = generateNeighborhoodCard(sampleAqi);
    expect(card.locationName).toBe("New Delhi");
    expect(card.riskSeverity).toBe("critical");
    expect(card.top3CommunityActions.length).toBe(3);
    // Should emphasize zero open biomass burning
    expect(card.top3CommunityActions[0]?.title).toContain("Zero Open Biomass");
    expect(card.emergencyIndoorChecklist.length).toBeGreaterThanOrEqual(4);
    expect(card.shareableSummaryText).toContain("CleanAir Neighborhood Alert");
  });

  it("should generate preventative actions for moderate AQI", () => {
    const moderateAqi: AqiData = {
      ...sampleAqi,
      aqi: 75,
      category: "moderate",
      categoryLabel: "Moderate",
      pm25: 23.5,
      locationName: "London",
    };

    const card = generateNeighborhoodCard(moderateAqi);
    expect(card.riskSeverity).toBe("medium");
    expect(card.top3CommunityActions.length).toBe(3);
    expect(card.top3CommunityActions[0]?.title).toContain("Consolidate Errands");
  });
});

