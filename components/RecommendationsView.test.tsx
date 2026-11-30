import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RecommendationsView } from "./RecommendationsView";
import { RecommendationsResponse } from "@/lib/ai/schemas";

describe("RecommendationsView Component", () => {
  const mockRecommendations: RecommendationsResponse = {
    generatedAt: "2026-11-29T12:00:00Z",
    source: "deterministic_fallback",
    currentRiskLevel: "Very Unhealthy",
    communityActionAlert: "High smog alert across metropolitan area.",
    topPriorityAction: "Run indoor Corsi-Rosenthal unit and avoid early morning outdoor exposure.",
    profileSummary: "New Delhi (3 members, children present, gas stove)",
    lowEmissionRoutines: [
      {
        id: "routine-time-shift",
        title: "Shift Essential Outdoor Activities to Early Afternoon",
        category: "low_emission_routine",
        summary: "Avoid peak morning thermal inversions.",
        actionSteps: ["Reschedule morning exercise to 1:00 PM.", "Keep windows sealed in morning."],
        timeframe: "Daily (1:00 PM - 3:30 PM)",
        costEstimate: "Zero Cost",
        applicabilityTag: "Peak Smog Avoidance",
        directImpact: {
          personalHealth: {
            pm25ExposureReductionPct: 54,
            pm25InhaledDoseReductionUg: 38.5,
            description: "Reduces alveolar particulate inhalation.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Personal exposure reduction.",
          },
          whyItWorks:
            "Thermal inversions break in the afternoon as solar heating deepens the planetary boundary layer.",
        },
      },
    ],
    iaqHacks: [
      {
        id: "iaq-corsi-rosenthal",
        title: "Deploy DIY Corsi-Rosenthal Box Air Purifier",
        category: "iaq_hack",
        summary: "Construct a 4-filter MERV-13 cube for high CADR clean air delivery.",
        actionSteps: ["Tape 4 MERV-13 filters around a 20-inch box fan.", "Position centrally."],
        timeframe: "Immediate (1-2 Hours)",
        costEstimate: "$$ ($25-$100)",
        applicabilityTag: "High CADR Filtration",
        directImpact: {
          personalHealth: {
            pm25ExposureReductionPct: 75,
            pm25InhaledDoseReductionUg: 85.0,
            description: "Filters over 85% of recirculated fine PM2.5 within 30 minutes.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Zero external combustion emissions.",
          },
          whyItWorks:
            "MERV-13 electrostatic media traps sub-micron particulate matters with low airflow resistance.",
        },
      },
    ],
    sustainableAlternatives: [
      {
        id: "alt-induction-swap",
        title: "Switch From Gas Burner to Portable Induction Cooktop",
        category: "sustainable_alternative",
        summary:
          "Eliminate unvented nitrogen dioxide and ultrafine particles inside the living space.",
        actionSteps: [
          "Use induction cooktop for high-heat boiling and stir-frying.",
          "Keep range hood on.",
        ],
        timeframe: "Medium Term",
        costEstimate: "$$ ($25-$100)",
        applicabilityTag: "Indoor Combustion Elimination",
        directImpact: {
          personalHealth: {
            pm25ExposureReductionPct: 60,
            pm25InhaledDoseReductionUg: 42.0,
            description: "Zero direct indoor NO2 or combustion aerosols generated.",
          },
          communityEmission: {
            co2eReductionKg: 1.8,
            noxReductionGrams: 14.5,
            pmReductionGrams: 3.2,
            description: "Prevents residential fossil gas combustion emissions.",
          },
          whyItWorks:
            "Electromagnetic induction heats ferrous pans directly without flame combustion products.",
        },
      },
    ],
  };

  it("renders loading skeleton with aria-busy when isLoading is true", () => {
    render(
      <RecommendationsView
        recommendations={null}
        isLoading={true}
        adoptedHabitIds={[]}
        onToggleHabit={vi.fn()}
      />
    );

    const skeleton = screen.getByLabelText(/generating personalized recommendations/i);
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute("aria-busy", "true");
  });

  it("renders recommendations header and category tabs", () => {
    render(
      <RecommendationsView
        recommendations={mockRecommendations}
        isLoading={false}
        adoptedHabitIds={[]}
        onToggleHabit={vi.fn()}
      />
    );

    expect(screen.getByText("Personalized Action Engine")).toBeInTheDocument();
    expect(screen.getByText(/Calibrated Rule Engine/i)).toBeInTheDocument();
    expect(screen.getByText(/Low-Emission Daily Routines/i)).toBeInTheDocument();
    expect(screen.getByText(/Indoor Air Quality \(IAQ\) Hacks/i)).toBeInTheDocument();
    expect(screen.getByText(/Sustainable Alternatives/i)).toBeInTheDocument();
  });

  it("switches category tabs and displays corresponding recommendation cards", () => {
    render(
      <RecommendationsView
        recommendations={mockRecommendations}
        isLoading={false}
        adoptedHabitIds={[]}
        onToggleHabit={vi.fn()}
      />
    );

    // Initial tab: Low-Emission Daily Routines
    expect(
      screen.getByText("Shift Essential Outdoor Activities to Early Afternoon")
    ).toBeInTheDocument();

    // Click IAQ Hacks tab
    fireEvent.click(screen.getByRole("tab", { name: /Indoor Air Quality \(IAQ\) Hacks/i }));
    expect(screen.getByText("Deploy DIY Corsi-Rosenthal Box Air Purifier")).toBeInTheDocument();

    // Click Sustainable Alternatives tab
    fireEvent.click(screen.getByRole("tab", { name: /Sustainable Alternatives/i }));
    expect(
      screen.getByText("Switch From Gas Burner to Portable Induction Cooktop")
    ).toBeInTheDocument();
  });

  it("calls onToggleHabit when clicking the adopt habit button", () => {
    const handleToggle = vi.fn();
    render(
      <RecommendationsView
        recommendations={mockRecommendations}
        isLoading={false}
        adoptedHabitIds={["routine-time-shift"]}
        onToggleHabit={handleToggle}
      />
    );

    const adoptedButton = screen.getByRole("button", { name: /In My Plan/i });
    expect(adoptedButton).toBeInTheDocument();
    expect(adoptedButton).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(adoptedButton);
    expect(handleToggle).toHaveBeenCalledWith("routine-time-shift");
  });
});
