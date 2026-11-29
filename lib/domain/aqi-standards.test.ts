import { describe, it, expect } from "vitest";
import {
  getAqiCategory,
  calculatePm25Aqi,
  AQI_CATEGORIES,
} from "./aqi-standards";

describe("AQI Standards and Breakpoints", () => {
  it("should categorize standard EPA AQI values correctly", () => {
    expect(getAqiCategory(25).category).toBe("good");
    expect(getAqiCategory(50).category).toBe("good");
    expect(getAqiCategory(75).category).toBe("moderate");
    expect(getAqiCategory(100).category).toBe("moderate");
    expect(getAqiCategory(125).category).toBe("unhealthy_sensitive");
    expect(getAqiCategory(150).category).toBe("unhealthy_sensitive");
    expect(getAqiCategory(175).category).toBe("unhealthy");
    expect(getAqiCategory(200).category).toBe("unhealthy");
    expect(getAqiCategory(250).category).toBe("very_unhealthy");
    expect(getAqiCategory(300).category).toBe("very_unhealthy");
    expect(getAqiCategory(350).category).toBe("hazardous");
    expect(getAqiCategory(500).category).toBe("hazardous");
  });

  it("should convert PM2.5 concentrations to US AQI using piecewise linear interpolation", () => {
    // 0 µg/m³ -> 0 AQI
    expect(calculatePm25Aqi(0)).toBe(0);
    // 12.0 µg/m³ -> 50 AQI (Good boundary)
    expect(calculatePm25Aqi(12.0)).toBe(50);
    // 35.4 µg/m³ -> 100 AQI (Moderate boundary)
    expect(calculatePm25Aqi(35.4)).toBe(100);
    // 55.4 µg/m³ -> 150 AQI (Sensitive boundary)
    expect(calculatePm25Aqi(55.4)).toBe(150);
    // 150.4 µg/m³ -> 200 AQI (Unhealthy boundary)
    expect(calculatePm25Aqi(150.4)).toBe(200);
    // 250.4 µg/m³ -> 300 AQI (Very Unhealthy boundary)
    expect(calculatePm25Aqi(250.4)).toBe(300);
  });

  it("should include guidance for all vulnerable categories across tiers", () => {
    const hazardous = AQI_CATEGORIES.hazardous;
    expect(hazardous.vulnerableGuidance.children).toBeDefined();
    expect(hazardous.vulnerableGuidance.children.length).toBeGreaterThan(10);
    expect(hazardous.vulnerableGuidance.asthma).toBeDefined();
    expect(hazardous.vulnerableGuidance.asthma.length).toBeGreaterThan(10);
    expect(hazardous.vulnerableGuidance.elderly).toBeDefined();
    expect(hazardous.vulnerableGuidance.cardiovascular).toBeDefined();
  });
});

