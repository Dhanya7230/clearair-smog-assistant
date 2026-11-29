/**
 * Centralized Application Constants
 * Eliminates magic numbers, strings, and hardcoded values across ClearAir.
 */

export const APP_CONFIG = {
  NAME: "ClearAir",
  TAGLINE: "Winter Smog AI",
  VERSION: "1.0.0",
} as const;

export const API_ENDPOINTS = {
  OPEN_METEO_AIR_QUALITY: "https://air-quality-api.open-meteo.com/v1/air-quality",
  OPEN_METEO_GEOCODING: "https://geocoding-api.open-meteo.com/v1/search",
} as const;

export const CACHE_CONFIG = {
  AQI_TTL_MS: 15 * 60 * 1000, // 15 minutes
  RECOMMENDATIONS_TTL_MS: 20 * 60 * 1000, // 20 minutes
  RATE_LIMIT_CLEANUP_INTERVAL_MS: 5 * 60 * 1000, // 5 minutes
  GEOCODE_REVALIDATE_SECONDS: 3600,
  AQI_REVALIDATE_SECONDS: 900,
} as const;

export const SECURITY_CONFIG = {
  RATE_LIMIT_MAX_REQUESTS: 30,
  RATE_LIMIT_WINDOW_MS: 60 * 1000, // 60 seconds
  MAX_REQUEST_BODY_BYTES: 50 * 1024, // 50 KB
  GEMINI_TIMEOUT_MS: 12000, // 12 seconds
  EXTERNAL_FETCH_TIMEOUT_MS: 6000, // 6 seconds
} as const;

export const WHO_AIR_QUALITY_GUIDELINES_24H = {
  PM25_UG_M3: 15.0,
  PM10_UG_M3: 45.0,
  NO2_UG_M3: 25.0,
  O3_UG_M3: 100.0,
} as const;

export const EPIDEMIOLOGICAL_CONSTANTS = {
  BERKELEY_EARTH_CIGARETTE_UG_PM25: 20.0, // ~20-22 µg inhaled PM2.5 dose equals 1 cigarette
  PASSENGER_CAR_CO2E_KG_PER_KM: 0.192, // Average passenger ICE car emissions
  MATURE_TREE_CO2_KG_PER_DAY: 0.0575, // ~21 kg CO2/year per mature tree
  BASELINE_PM25_REFERENCE_UG: 50.0, // Standard reference level for dose scaling
  MAX_COMPOUND_EXPOSURE_PCT: 95,
} as const;

export const DIURNAL_FACTORS = {
  MORNING_PEAK_START: 6,
  MORNING_PEAK_END: 9,
  MORNING_MULTIPLIER: 1.35,
  MIDDAY_DIP_START: 13,
  MIDDAY_DIP_END: 16,
  MIDDAY_MULTIPLIER: 0.72,
  EVENING_PEAK_START: 20,
  EVENING_PEAK_END: 23,
  EVENING_MULTIPLIER: 1.25,
} as const;

export const DEFAULT_USER_PROFILE = {
  cityName: "New Delhi",
  latitude: 28.6139,
  longitude: 77.209,
  householdSize: 3,
  vulnerableMembers: ["children", "asthma_respiratory"] as const,
  commuteMode: "drive_alone_petrol" as const,
  cookingFuel: "natural_gas" as const,
  ventilationSetup: "window_only" as const,
  budgetTier: "diy_ultra_low_cost" as const,
  homeType: "apartment_high_rise" as const,
  heatingType: "gas_furnace" as const,
} as const;
