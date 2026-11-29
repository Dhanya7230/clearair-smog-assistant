import { z } from "zod";

export const VulnerableMemberEnum = z.enum([
  "children",
  "elderly",
  "asthma_respiratory",
  "cardiovascular",
  "pregnant",
  "none",
]);
export type VulnerableMember = z.infer<typeof VulnerableMemberEnum>;

export const CommuteModeEnum = z.enum([
  "drive_alone_petrol",
  "drive_alone_diesel",
  "drive_alone_ev",
  "carpool",
  "public_transit",
  "active_walking_cycling",
  "work_from_home",
]);
export type CommuteMode = z.infer<typeof CommuteModeEnum>;

export const CookingFuelEnum = z.enum([
  "natural_gas",
  "lpg",
  "electric_induction",
  "biomass_wood_coal",
  "kerosene",
]);
export type CookingFuel = z.infer<typeof CookingFuelEnum>;

export const VentilationSetupEnum = z.enum([
  "dedicated_exhaust_hood",
  "window_only",
  "mechanical_erv_hrv",
  "poor_or_none",
]);
export type VentilationSetup = z.infer<typeof VentilationSetupEnum>;

export const BudgetTierEnum = z.enum([
  "diy_ultra_low_cost",
  "moderate",
  "commercial_premium",
]);
export type BudgetTier = z.infer<typeof BudgetTierEnum>;

export const HomeTypeEnum = z.enum([
  "apartment_high_rise",
  "detached_house",
  "townhouse",
  "older_drafty_home",
]);
export type HomeType = z.infer<typeof HomeTypeEnum>;

export const HeatingTypeEnum = z.enum([
  "heat_pump",
  "district_radiator",
  "gas_furnace",
  "wood_stove_fireplace",
  "electric_resistance",
]);
export type HeatingType = z.infer<typeof HeatingTypeEnum>;

export const UserProfileSchema = z.object({
  cityName: z.string().min(1).default("New Delhi"),
  latitude: z.number().min(-90).max(90).default(28.6139),
  longitude: z.number().min(-180).max(180).default(77.209),
  householdSize: z.number().int().min(1).max(20).default(3),
  vulnerableMembers: z.array(VulnerableMemberEnum).default(["children", "asthma_respiratory"]),
  commuteMode: CommuteModeEnum.default("drive_alone_petrol"),
  cookingFuel: CookingFuelEnum.default("natural_gas"),
  ventilationSetup: VentilationSetupEnum.default("window_only"),
  budgetTier: BudgetTierEnum.default("diy_ultra_low_cost"),
  homeType: HomeTypeEnum.default("apartment_high_rise"),
  heatingType: HeatingTypeEnum.default("gas_furnace"),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const AqiRiskCategoryEnum = z.enum([
  "good",
  "moderate",
  "unhealthy_sensitive",
  "unhealthy",
  "very_unhealthy",
  "hazardous",
]);
export type AqiRiskCategory = z.infer<typeof AqiRiskCategoryEnum>;

export const HourlyAqiItemSchema = z.object({
  time: z.string(),
  aqi: z.number(),
  pm25: z.number(),
  pm10: z.number(),
  no2: z.number(),
  o3: z.number(),
});
export type HourlyAqiItem = z.infer<typeof HourlyAqiItemSchema>;

export const AqiDataSchema = z.object({
  aqi: z.number().min(0),
  category: AqiRiskCategoryEnum,
  categoryLabel: z.string(),
  pm25: z.number().min(0),
  pm10: z.number().min(0),
  no2: z.number().min(0),
  o3: z.number().min(0),
  temperature: z.number().optional(),
  humidity: z.number().optional(),
  dominantPollutant: z.string().default("pm25"),
  locationName: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  timestamp: z.string(),
  hourly: z.array(HourlyAqiItemSchema).default([]),
});
export type AqiData = z.infer<typeof AqiDataSchema>;

export const DirectImpactSchema = z.object({
  personalHealth: z.object({
    pm25ExposureReductionPct: z.number().min(0).max(100),
    pm25InhaledDoseReductionUg: z.number().min(0),
    description: z.string(),
  }),
  communityEmission: z.object({
    co2eReductionKg: z.number().min(0),
    noxReductionGrams: z.number().min(0),
    pmReductionGrams: z.number().min(0),
    description: z.string(),
  }),
  whyItWorks: z.string().min(10),
});
export type DirectImpact = z.infer<typeof DirectImpactSchema>;

export const RecommendationCategoryEnum = z.enum([
  "low_emission_routine",
  "iaq_hack",
  "sustainable_alternative",
]);
export type RecommendationCategory = z.infer<typeof RecommendationCategoryEnum>;

export const RecommendationItemSchema = z.object({
  id: z.string(),
  title: z.string().min(3),
  category: RecommendationCategoryEnum,
  summary: z.string().min(10),
  actionSteps: z.array(z.string().min(3)).min(1),
  timeframe: z.string(),
  costEstimate: z.enum(["Zero Cost", "$ (<$25)", "$$ ($25-$100)", "$$$ ($100+)"]),
  applicabilityTag: z.string(),
  directImpact: DirectImpactSchema,
});
export type RecommendationItem = z.infer<typeof RecommendationItemSchema>;

export const RecommendationsResponseSchema = z.object({
  generatedAt: z.string(),
  source: z.enum(["gemini", "deterministic_fallback"]),
  profileSummary: z.string(),
  currentRiskLevel: z.string(),
  topPriorityAction: z.string(),
  communityActionAlert: z.string(),
  lowEmissionRoutines: z.array(RecommendationItemSchema).min(1),
  iaqHacks: z.array(RecommendationItemSchema).min(1),
  sustainableAlternatives: z.array(RecommendationItemSchema).min(1),
});
export type RecommendationsResponse = z.infer<typeof RecommendationsResponseSchema>;

export const RecommendationsRequestSchema = z.object({
  profile: UserProfileSchema,
  aqiData: AqiDataSchema,
});
export type RecommendationsRequest = z.infer<typeof RecommendationsRequestSchema>;

export const CityGeocodeResultSchema = z.object({
  id: z.number().or(z.string()),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  countryCode: z.string().optional(),
  admin1: z.string().optional(),
});
export type CityGeocodeResult = z.infer<typeof CityGeocodeResultSchema>;

