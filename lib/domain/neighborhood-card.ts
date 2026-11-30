/**
 * Neighborhood Action Card Generator
 * Produces structured, printable, and shareable community alert cards.
 */

import { AqiData } from "@/lib/ai/schemas";
import { getAqiCategory } from "./aqi-standards";

export interface NeighborhoodActionCardData {
  title: string;
  locationName: string;
  generatedDate: string;
  aqiValue: number;
  categoryLabel: string;
  riskSeverity: "low" | "medium" | "high" | "critical";
  summaryGuidance: string;
  top3CommunityActions: Array<{
    title: string;
    description: string;
    targetEmissionImpact: string;
  }>;
  emergencyIndoorChecklist: Array<{
    task: string;
    targetGroup: string;
  }>;
  hotlineOrResource: string;
  shareableSummaryText: string;
}

export function generateNeighborhoodCard(aqiData: AqiData): NeighborhoodActionCardData {
  const categoryInfo = getAqiCategory(aqiData.aqi);
  const isHighOrHazardous = aqiData.aqi >= 151;
  const isModerateOrHigher = aqiData.aqi > 50;

  const top3CommunityActions = isHighOrHazardous
    ? [
        {
          title: "Enforce Zero Open Biomass / Waste Burning",
          description:
            "Report and halt all leaf, garbage, and uncontained wood burning immediately.",
          targetEmissionImpact: "Prevents up to 120g PM2.5/hour per open fire source.",
        },
        {
          title: "Carpool, Telecommute, or Transit Swaps",
          description:
            "Cut non-essential vehicle trips during morning (7-10 AM) and evening (6-9 PM) inversion peaks.",
          targetEmissionImpact:
            "Cuts localized combustion NOx by ~4.8g per 15km vehicle trip avoided.",
        },
        {
          title: "Idle Reduction at Schools & Commercial Drop-offs",
          description:
            "Turn off vehicle engines while parked outside school zones and market plazas.",
          targetEmissionImpact: "Prevents concentrated ground-level exhaust plumes near children.",
        },
      ]
    : [
        {
          title: "Consolidate Errands & Share Trips",
          description: "Combine multiple grocery and school runs into single shared trips.",
          targetEmissionImpact: "Reduces weekly transport emissions by 25-40%.",
        },
        {
          title: "Avoid Yard Waste Burning",
          description: "Compost or bag garden cuttings rather than burning them.",
          targetEmissionImpact: "Protects neighborhood air from fine smoke stagnation.",
        },
        {
          title: "Check Home Heating Efficiency",
          description: "Clean furnace filters and seal window gaps to reduce fuel consumption.",
          targetEmissionImpact: "Saves 3-5 kg CO2e per day during cold spells.",
        },
      ];

  const emergencyIndoorChecklist = [
    {
      task: "Seal drafty windows and exterior door thresholds with weatherstripping or rolled towels.",
      targetGroup: "All households",
    },
    {
      task: "Run HEPA or DIY Corsi-Rosenthal filter in sleeping quarters continuously.",
      targetGroup: "Children & elderly",
    },
    {
      task: "Keep rapid-relief bronchodilator inhalers filled and within arm's reach.",
      targetGroup: "Asthma & respiratory sensitive",
    },
    {
      task: "Cook with exhaust hoods running and lids tightly fitted to prevent indoor PM spikes.",
      targetGroup: "All households",
    },
    {
      task: "Wear certified N95/FFP2 masks for any essential outdoor transit or walking.",
      targetGroup: "Commuters & active travelers",
    },
  ];

  const riskSeverity =
    aqiData.aqi > 200
      ? "critical"
      : aqiData.aqi > 150
        ? "high"
        : isModerateOrHigher
          ? "medium"
          : "low";

  const shareableSummaryText = `🚨 CleanAir Neighborhood Alert for ${aqiData.locationName}:
Current AQI is ${aqiData.aqi} (${categoryInfo.label}, PM2.5: ${Math.round(aqiData.pm25)} µg/m³).
Top community action: ${top3CommunityActions[0]?.title ?? "Reduce emissions"}.
Check your indoor air safety plan and protect vulnerable family members today!`;

  return {
    title: `Neighborhood Air Quality & Action Card — ${aqiData.locationName}`,
    locationName: aqiData.locationName,
    generatedDate: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    aqiValue: aqiData.aqi,
    categoryLabel: categoryInfo.label,
    riskSeverity,
    summaryGuidance: categoryInfo.generalHealthAdvice,
    top3CommunityActions,
    emergencyIndoorChecklist,
    hotlineOrResource: "National Clean Air Resources / WHO Urban Smog Guidelines",
    shareableSummaryText,
  };
}
