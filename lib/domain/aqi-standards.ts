/**
 * Air Quality Standards and Categorization Engine
 * Based on US EPA AQI standard and WHO guidelines.
 */

import { AqiRiskCategory } from "@/lib/ai/schemas";

export interface AqiCategoryInfo {
  category: AqiRiskCategory;
  label: string;
  minAqi: number;
  maxAqi: number;
  colorHex: string;
  bgColorClass: string;
  textColorClass: string;
  borderColorClass: string;
  badgeBgClass: string;
  badgeTextClass: string;
  shortDescription: string;
  generalHealthAdvice: string;
  vulnerableGuidance: {
    children: string;
    elderly: string;
    asthma: string;
    cardiovascular: string;
  };
}

export const AQI_CATEGORIES: Record<AqiRiskCategory, AqiCategoryInfo> = {
  good: {
    category: "good",
    label: "Good",
    minAqi: 0,
    maxAqi: 50,
    colorHex: "#0d9488", // Accessible Teal
    bgColorClass: "bg-teal-50",
    textColorClass: "text-teal-900",
    borderColorClass: "border-teal-300",
    badgeBgClass: "bg-teal-100",
    badgeTextClass: "text-teal-900",
    shortDescription: "Air quality is satisfactory, and air pollution poses little or no risk.",
    generalHealthAdvice: "Great day for outdoor activities, sports, and natural home ventilation.",
    vulnerableGuidance: {
      children: "Outdoor play and school sports are completely safe.",
      elderly: "Safe for regular walking and outdoor exercise.",
      asthma: "No heightened risk of respiratory irritation.",
      cardiovascular: "Standard daily activity recommended.",
    },
  },
  moderate: {
    category: "moderate",
    label: "Moderate",
    minAqi: 51,
    maxAqi: 100,
    colorHex: "#ca8a04", // High-contrast amber
    bgColorClass: "bg-amber-50",
    textColorClass: "text-amber-950",
    borderColorClass: "border-amber-300",
    badgeBgClass: "bg-amber-100",
    badgeTextClass: "text-amber-950",
    shortDescription:
      "Air quality is acceptable; however, sensitive individuals may experience mild effects.",
    generalHealthAdvice:
      "Most people can continue normal activities. Unusually sensitive individuals should monitor symptoms.",
    vulnerableGuidance: {
      children:
        "Safe for outdoor play, but reduce intense prolonged exertion if coughing develops.",
      elderly: "Safe for normal walks; monitor if sensitive to dust.",
      asthma: "Keep fast-acting inhalers accessible; observe any mild wheezing during exercise.",
      cardiovascular: "Generally safe; stay hydrated.",
    },
  },
  unhealthy_sensitive: {
    category: "unhealthy_sensitive",
    label: "Unhealthy for Sensitive Groups",
    minAqi: 101,
    maxAqi: 150,
    colorHex: "#ea580c", // High-contrast orange
    bgColorClass: "bg-orange-50",
    textColorClass: "text-orange-950",
    borderColorClass: "border-orange-300",
    badgeBgClass: "bg-orange-100",
    badgeTextClass: "text-orange-950",
    shortDescription:
      "Members of sensitive groups may experience health effects. General public is less likely to be affected.",
    generalHealthAdvice:
      "Sensitive groups should reduce prolonged or heavy outdoor exertion. Shift workouts indoors or to early afternoon.",
    vulnerableGuidance: {
      children:
        "Avoid vigorous outdoor running during morning rush hours; recess should prefer shaded or indoor gyms.",
      elderly: "Limit strenuous gardening or long outdoor walks to when smog clears.",
      asthma:
        "High alert: take preventive medication as prescribed; wear a well-fitted mask if walking outdoors.",
      cardiovascular: "Avoid heavy cardio outdoors; monitor chest tightness.",
    },
  },
  unhealthy: {
    category: "unhealthy",
    label: "Unhealthy",
    minAqi: 151,
    maxAqi: 200,
    colorHex: "#dc2626", // Vivid red
    bgColorClass: "bg-red-50",
    textColorClass: "text-red-950",
    borderColorClass: "border-red-400",
    badgeBgClass: "bg-red-100",
    badgeTextClass: "text-red-950",
    shortDescription:
      "Everyone may begin to experience health effects; members of sensitive groups may experience more serious effects.",
    generalHealthAdvice:
      "Everyone should cut back on outdoor exertion. Seal windows and run indoor air purifiers or DIY filters.",
    vulnerableGuidance: {
      children:
        "Keep children indoors during peak morning and night hours; avoid outdoor sports completely.",
      elderly: "Remain indoors in filtered rooms; avoid morning walks near traffic arteries.",
      asthma:
        "High risk of acute flare-ups; wear N95/FFP2 respirator if outdoors; run HEPA air filtration.",
      cardiovascular:
        "Strictly avoid outdoor physical exertion; consult doctor if fatigue or palpitations occur.",
    },
  },
  very_unhealthy: {
    category: "very_unhealthy",
    label: "Very Unhealthy",
    minAqi: 201,
    maxAqi: 300,
    colorHex: "#9333ea", // Purple
    bgColorClass: "bg-purple-50",
    textColorClass: "text-purple-950",
    borderColorClass: "border-purple-400",
    badgeBgClass: "bg-purple-100",
    badgeTextClass: "text-purple-950",
    shortDescription: "Health alert: The risk of health effects is increased for everyone.",
    generalHealthAdvice:
      "Stay indoors as much as possible. Keep doors and windows tightly closed. Wear certified N95/KN95 respirators if going outside.",
    vulnerableGuidance: {
      children:
        "Must avoid all outdoor physical activity. Indoor school days and closed ventilation required.",
      elderly:
        "Do not leave the house unless necessary. Keep air purifier running on continuous medium-high.",
      asthma:
        "Critical danger zone: keep emergency inhalers at bedside. Avoid any indoor smoke (candles, incense, unvented gas).",
      cardiovascular: "Avoid all exertion. Rest in clean air sanctuary rooms.",
    },
  },
  hazardous: {
    category: "hazardous",
    label: "Hazardous",
    minAqi: 301,
    maxAqi: 500,
    colorHex: "#7f1d1d", // Deep Maroon
    bgColorClass: "bg-rose-100",
    textColorClass: "text-rose-950",
    borderColorClass: "border-rose-700",
    badgeBgClass: "bg-rose-200",
    badgeTextClass: "text-rose-950",
    shortDescription:
      "Health warning of emergency conditions: The entire population is even more likely to be affected.",
    generalHealthAdvice:
      "Emergency smog alert. Everyone should avoid all physical outdoor activities. Create a sealed clean-air room at home.",
    vulnerableGuidance: {
      children:
        "Complete outdoor restriction. Seal door sweeps and window drafts with wet towels or tape.",
      elderly: "Absolute indoor confinement with continuous HEPA/Corsi-Rosenthal air filtration.",
      asthma:
        "Severe emergency risk. Have asthma action plan ready. Seek medical attention immediately if dyspnea occurs.",
      cardiovascular: "High risk of acute myocardial strain. Avoid cold air and all exertion.",
    },
  },
};

/**
 * Determine the AQI risk category from a numerical US EPA AQI value
 */
export function getAqiCategory(aqi: number): AqiCategoryInfo {
  if (aqi <= 50) return AQI_CATEGORIES.good;
  if (aqi <= 100) return AQI_CATEGORIES.moderate;
  if (aqi <= 150) return AQI_CATEGORIES.unhealthy_sensitive;
  if (aqi <= 200) return AQI_CATEGORIES.unhealthy;
  if (aqi <= 300) return AQI_CATEGORIES.very_unhealthy;
  return AQI_CATEGORIES.hazardous;
}

/**
 * Calculate EPA AQI from PM2.5 concentration in µg/m³
 * Using official EPA breakpoints
 */
export function calculatePm25Aqi(pm25: number): number {
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
    { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 },
  ];

  if (pm25 < 0) return 0;

  for (const bp of breakpoints) {
    if (pm25 <= bp.cHigh) {
      const aqi = ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow;
      return Math.round(aqi);
    }
  }

  // Beyond 500 µg/m³
  const last = breakpoints[breakpoints.length - 1];
  if (!last) return 500;
  return Math.min(999, Math.round(500 + ((pm25 - last.cHigh) / (600 - last.cHigh)) * 100));
}
