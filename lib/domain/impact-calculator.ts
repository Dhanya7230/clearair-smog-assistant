/**
 * Impact Calculator Domain Engine
 * Quantitatively grounds personal health exposure reduction & community emission savings.
 * Based on EPA, WHO, and Berkeley Earth epidemiological equivalence standards.
 */

import { DirectImpact } from "@/lib/ai/schemas";
import { EPIDEMIOLOGICAL_CONSTANTS } from "@/lib/constants";

export interface HabitDefinition {
  id: string;
  name: string;
  category: "routine" | "iaq" | "sustainable";
  dailyHealthReductionUg: number; // Daily PM2.5 inhalation dose avoided (µg/day)
  dailyExposureReductionPct: number; // % reduction in personal exposure
  dailyCo2eSavedKg: number; // Daily CO2e emissions avoided (kg)
  dailyNoxSavedG: number; // Daily NOx avoided (grams)
  dailyPmSavedG: number; // Daily PM avoided from emission sources (grams)
  description: string;
  evidenceMechanism: string;
}

export const CORE_HABITS: HabitDefinition[] = [
  {
    id: "shift-outdoor-exercise",
    name: "Shift Exercise from Morning Rush to Early Afternoon",
    category: "routine",
    dailyHealthReductionUg: 36.4,
    dailyExposureReductionPct: 52,
    dailyCo2eSavedKg: 0,
    dailyNoxSavedG: 0,
    dailyPmSavedG: 0,
    description:
      "Move strenuous outdoor walking or jogging from 7:00-9:00 AM to 1:00-3:00 PM when winter thermal inversions lift.",
    evidenceMechanism:
      "Boundary layer height expands during peak solar irradiance, diluting ground-level particulate concentrations by 40-60% compared to stagnant nighttime inversion layers.",
  },
  {
    id: "wear-n95-commute",
    name: "Wear Certified N95/FFP2 Respirator During Commute",
    category: "routine",
    dailyHealthReductionUg: 48.2,
    dailyExposureReductionPct: 92,
    dailyCo2eSavedKg: 0,
    dailyNoxSavedG: 0,
    dailyPmSavedG: 0,
    description:
      "Wear an electrostatically charged N95 respirator during all outdoor walking, cycling, or transit waiting times.",
    evidenceMechanism:
      "NIOSH-certified N95 media captures >95% of fine and ultrafine particles (0.1-0.3 µm) via electrostatic attraction and inertial impaction, drastically reducing alveolar deposition.",
  },
  {
    id: "carpool-or-transit",
    name: "Swap Solo Driving for Carpool or Metro Transit",
    category: "routine",
    dailyHealthReductionUg: 12.5,
    dailyExposureReductionPct: 25,
    dailyCo2eSavedKg: 2.85,
    dailyNoxSavedG: 4.8,
    dailyPmSavedG: 0.35,
    description:
      "Share rides with colleagues or take the train/bus for your daily 15-20 km round-trip commute.",
    evidenceMechanism:
      "Passenger rail and 3-person carpools cut per-passenger fossil fuel combustion by 65-80%, mitigating both localized tailpipe NOx and tire/brake wear particulate emissions.",
  },
  {
    id: "diy-corsi-rosenthal",
    name: "Deploy DIY Corsi-Rosenthal Box / HEPA in Bedroom",
    category: "iaq",
    dailyHealthReductionUg: 54.0,
    dailyExposureReductionPct: 78,
    dailyCo2eSavedKg: 0.1,
    dailyNoxSavedG: 0,
    dailyPmSavedG: 0,
    description:
      "Run a 4-MERV-13 filter box fan cube in the main bedroom where household members sleep 8 hours.",
    evidenceMechanism:
      "MERV-13 filters operating at ~400-600 CFM CADR achieve multiple air changes per hour (ACH), cutting indoor PM2.5 infiltration from 75% of ambient to below 15%.",
  },
  {
    id: "seal-window-drafts",
    name: "Weatherstrip Windows & Tape Door Sweeps",
    category: "iaq",
    dailyHealthReductionUg: 22.8,
    dailyExposureReductionPct: 35,
    dailyCo2eSavedKg: 0.45,
    dailyNoxSavedG: 0.2,
    dailyPmSavedG: 0,
    description:
      "Apply self-adhesive foam strips to window frames and draft stoppers under exterior doors.",
    evidenceMechanism:
      "Reduces uncontrolled building air leakage (envelope infiltration rate), curbing passive entry of particulate-laden winter smog during high wind or inversion hours.",
  },
  {
    id: "kitchen-exhaust-lid-cooking",
    name: "Cook with Covered Pots & Run Range Hood on High",
    category: "iaq",
    dailyHealthReductionUg: 31.5,
    dailyExposureReductionPct: 65,
    dailyCo2eSavedKg: 0.2,
    dailyNoxSavedG: 2.5,
    dailyPmSavedG: 0.15,
    description:
      "Keep lids on simmering pans, turn on range exhaust 2 minutes before igniting burners, and keep it on 5 minutes after.",
    evidenceMechanism:
      "Captures oil aerosolization and combustion gases (NO2, CO, PM0.1) at source capture efficiency >70%, preventing rapid spike of indoor ultrafines into living zones.",
  },
  {
    id: "avoid-wood-fireplace",
    name: "Eliminate Wood-Burning Fireplace & Backyard Incineration",
    category: "sustainable",
    dailyHealthReductionUg: 42.0,
    dailyExposureReductionPct: 60,
    dailyCo2eSavedKg: 14.5,
    dailyNoxSavedG: 28.0,
    dailyPmSavedG: 95.0,
    description:
      "Use electric heat pump or sealed radiators instead of residential wood stoves or open fireplace logs.",
    evidenceMechanism:
      "Wood combustion produces up to 100 times more fine particulate mass per megajoule than electric heating, emitting carcinogenic polycyclic aromatic hydrocarbons (PAHs) directly into neighborhood breathing zones.",
  },
  {
    id: "electric-induction-swap",
    name: "Switch from Gas to Portable Electric Induction Burner",
    category: "sustainable",
    dailyHealthReductionUg: 18.0,
    dailyExposureReductionPct: 40,
    dailyCo2eSavedKg: 0.85,
    dailyNoxSavedG: 8.4,
    dailyPmSavedG: 0.08,
    description:
      "Use a plug-in single or double induction cooktop for daily meal prep instead of unvented natural gas or LPG burners.",
    evidenceMechanism:
      "Eliminates direct methane and combustion byproducts, halting indoor NO2 peaks that exceed 200 µg/m³ during gas burner operation and trigger pediatric asthma exacerbations.",
  },
  {
    id: "smart-nighttime-thermostat",
    name: "Eco-Thermostat Setback & Thermal Curtains",
    category: "sustainable",
    dailyHealthReductionUg: 8.5,
    dailyExposureReductionPct: 15,
    dailyCo2eSavedKg: 3.2,
    dailyNoxSavedG: 5.1,
    dailyPmSavedG: 0.1,
    description:
      "Lower heating setpoint by 2°C (3.6°F) at night and close heavy insulated thermal drapes at sunset.",
    evidenceMechanism:
      "Reduces boiler/furnace fuel duty cycles by 10-14%, directly reducing urban neighborhood chimney combustion emissions during winter peak stagnation.",
  },
];

export interface CumulativeImpactResult {
  period: "daily" | "weekly" | "monthly";
  days: number;
  totalPm25DoseReductionUg: number;
  avgExposureReductionPct: number;
  totalCo2eSavedKg: number;
  totalNoxSavedGrams: number;
  totalPmSavedGrams: number;
  cigaretteEquivalentsAvoided: number;
  carKmOffset: number;
  treeDaysEquivalent: number;
  cleanAirHoursGained: number;
}

/**
 * Calculate cumulative personal health and community emission impacts for selected habits.
 *
 * @param selectedHabitIds Array of adopted habit identifier strings
 * @param period Timeframe ("daily" | "weekly" | "monthly")
 * @returns CumulativeImpactResult containing quantitative savings and equivalencies
 */
export function calculateCumulativeImpact(
  selectedHabitIds: string[],
  period: "daily" | "weekly" | "monthly" = "weekly"
): CumulativeImpactResult {
  const days = period === "daily" ? 1 : period === "weekly" ? 7 : 30;

  const selectedHabits = CORE_HABITS.filter((h) => selectedHabitIds.includes(h.id));

  if (selectedHabits.length === 0) {
    return {
      period,
      days,
      totalPm25DoseReductionUg: 0,
      avgExposureReductionPct: 0,
      totalCo2eSavedKg: 0,
      totalNoxSavedGrams: 0,
      totalPmSavedGrams: 0,
      cigaretteEquivalentsAvoided: 0,
      carKmOffset: 0,
      treeDaysEquivalent: 0,
      cleanAirHoursGained: 0,
    };
  }

  let dailyHealthUg = 0;
  let dailyCo2eKg = 0;
  let dailyNoxG = 0;
  let dailyPmG = 0;
  let exposurePctSum = 0;

  for (const habit of selectedHabits) {
    dailyHealthUg += habit.dailyHealthReductionUg;
    dailyCo2eKg += habit.dailyCo2eSavedKg;
    dailyNoxG += habit.dailyNoxSavedG;
    dailyPmG += habit.dailyPmSavedG;
    exposurePctSum += habit.dailyExposureReductionPct;
  }

  const combinedExposurePct = Math.min(
    EPIDEMIOLOGICAL_CONSTANTS.MAX_COMPOUND_EXPOSURE_PCT,
    Math.round(100 * (1 - Math.pow(1 - exposurePctSum / (100 * selectedHabits.length), 1.2)))
  );

  const totalPm25DoseReductionUg = Math.round(dailyHealthUg * days * 10) / 10;
  const totalCo2eSavedKg = Math.round(dailyCo2eKg * days * 100) / 100;
  const totalNoxSavedGrams = Math.round(dailyNoxG * days * 10) / 10;
  const totalPmSavedGrams = Math.round(dailyPmG * days * 10) / 10;

  const cigaretteEquivalentsAvoided = Math.max(
    0,
    Math.round(
      (totalPm25DoseReductionUg / EPIDEMIOLOGICAL_CONSTANTS.BERKELEY_EARTH_CIGARETTE_UG_PM25) * 10
    ) / 10
  );

  const carKmOffset = Math.max(
    0,
    Math.round(totalCo2eSavedKg / EPIDEMIOLOGICAL_CONSTANTS.PASSENGER_CAR_CO2E_KG_PER_KM)
  );

  const treeDaysEquivalent = Math.max(
    0,
    Math.round(totalCo2eSavedKg / EPIDEMIOLOGICAL_CONSTANTS.MATURE_TREE_CO2_KG_PER_DAY)
  );

  const cleanAirHoursGained = Math.round(days * (combinedExposurePct / 100) * 16);

  return {
    period,
    days,
    totalPm25DoseReductionUg,
    avgExposureReductionPct: combinedExposurePct,
    totalCo2eSavedKg,
    totalNoxSavedGrams,
    totalPmSavedGrams,
    cigaretteEquivalentsAvoided,
    carKmOffset,
    treeDaysEquivalent,
    cleanAirHoursGained,
  };
}

/**
 * Creates a DirectImpact object tailored to specific current PM2.5 levels.
 *
 * @param baseImpact Baseline direct impact metrics
 * @param currentPm25 Real-time ambient PM2.5 concentration in µg/m³
 * @returns DirectImpact scaled proportionally to current atmospheric burden
 */
export function scaleDirectImpactToAqi(
  baseImpact: DirectImpact,
  currentPm25: number
): DirectImpact {
  const scalingFactor = Math.max(
    0.4,
    Math.min(3.5, currentPm25 / EPIDEMIOLOGICAL_CONSTANTS.BASELINE_PM25_REFERENCE_UG)
  );

  return {
    personalHealth: {
      pm25ExposureReductionPct: baseImpact.personalHealth.pm25ExposureReductionPct,
      pm25InhaledDoseReductionUg:
        Math.round(baseImpact.personalHealth.pm25InhaledDoseReductionUg * scalingFactor * 10) / 10,
      description: baseImpact.personalHealth.description,
    },
    communityEmission: {
      co2eReductionKg: baseImpact.communityEmission.co2eReductionKg,
      noxReductionGrams: baseImpact.communityEmission.noxReductionGrams,
      pmReductionGrams: baseImpact.communityEmission.pmReductionGrams,
      description: baseImpact.communityEmission.description,
    },
    whyItWorks: baseImpact.whyItWorks,
  };
}
