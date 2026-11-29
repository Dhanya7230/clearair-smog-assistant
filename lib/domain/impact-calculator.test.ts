import { describe, it, expect } from "vitest";
import {
  calculateCumulativeImpact,
  scaleDirectImpactToAqi,
  CORE_HABITS,
} from "./impact-calculator";

describe("Impact Calculator Domain Logic", () => {
  it("should return zeros when no habits are selected", () => {
    const result = calculateCumulativeImpact([], "weekly");
    expect(result.days).toBe(7);
    expect(result.totalPm25DoseReductionUg).toBe(0);
    expect(result.avgExposureReductionPct).toBe(0);
    expect(result.totalCo2eSavedKg).toBe(0);
    expect(result.totalNoxSavedGrams).toBe(0);
    expect(result.cigaretteEquivalentsAvoided).toBe(0);
    expect(result.carKmOffset).toBe(0);
  });

  it("should accurately calculate single habit impact for daily, weekly, and monthly periods", () => {
    const habitId = "diy-corsi-rosenthal";
    const habit = CORE_HABITS.find((h) => h.id === habitId);
    expect(habit).toBeDefined();
    if (!habit) return;

    const daily = calculateCumulativeImpact([habitId], "daily");
    expect(daily.days).toBe(1);
    expect(daily.totalPm25DoseReductionUg).toBe(habit.dailyHealthReductionUg);

    const weekly = calculateCumulativeImpact([habitId], "weekly");
    expect(weekly.days).toBe(7);
    expect(weekly.totalPm25DoseReductionUg).toBe(
      Math.round(habit.dailyHealthReductionUg * 7 * 10) / 10
    );

    const monthly = calculateCumulativeImpact([habitId], "monthly");
    expect(monthly.days).toBe(30);
    expect(monthly.totalPm25DoseReductionUg).toBe(
      Math.round(habit.dailyHealthReductionUg * 30 * 10) / 10
    );
  });

  it("should compute epidemiological cigarette equivalents based on Berkeley Earth standard (~20-22 µg)", () => {
    const weekly = calculateCumulativeImpact(["diy-corsi-rosenthal"], "weekly");
    // total dose ~ 54 * 7 = 378 µg. Divided by 20 = ~18.9 cigarettes
    expect(weekly.cigaretteEquivalentsAvoided).toBeGreaterThan(15);
  });

  it("should calculate vehicular CO2e and NOx reductions when carpool/transit habit is selected", () => {
    const weekly = calculateCumulativeImpact(["carpool-or-transit"], "weekly");
    expect(weekly.totalCo2eSavedKg).toBeGreaterThan(15);
    expect(weekly.totalNoxSavedGrams).toBeGreaterThan(25);
    expect(weekly.carKmOffset).toBeGreaterThan(50);
  });

  it("should properly scale personal health dose based on ambient PM2.5 levels", () => {
    const baseImpact = {
      personalHealth: {
        pm25ExposureReductionPct: 50,
        pm25InhaledDoseReductionUg: 30,
        description: "Standard exposure",
      },
      communityEmission: {
        co2eReductionKg: 1,
        noxReductionGrams: 2,
        pmReductionGrams: 0.5,
        description: "Direct emissions",
      },
      whyItWorks: "Mechanistic explanation.",
    };

    const scaledHigh = scaleDirectImpactToAqi(baseImpact, 150);
    // At 150 µg/m³ (3x 50 baseline), scaled dose should be ~90 µg
    expect(scaledHigh.personalHealth.pm25InhaledDoseReductionUg).toBe(90);

    const scaledLow = scaleDirectImpactToAqi(baseImpact, 25);
    // Capped by minimum scaling factor
    expect(scaledLow.personalHealth.pm25InhaledDoseReductionUg).toBeLessThan(30);
  });
});

