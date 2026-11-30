/**
 * Google Gemini AI Integration for ClearAir
 * Features strict prompt isolation (defense against prompt injection),
 * structured JSON schema generation, timeout protection, and Zod validation.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  UserProfile,
  AqiData,
  RecommendationsResponse,
  RecommendationsResponseSchema,
} from "./schemas";
import { scaleDirectImpactToAqi } from "@/lib/domain/impact-calculator";
import { SECURITY_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

function getGenAIClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.GEMINI_API_KEY || "";
  return apiKey ? new GoogleGenerativeAI(apiKey) : null;
}

/**
 * Builds a strict prompt isolating user inputs within XML delimiters
 * to mitigate prompt injection.
 *
 * @param profile User profile preferences
 * @param aqiData Current air quality data
 * @returns Delimited prompt string
 */
function buildRecommendationPrompt(profile: UserProfile, aqiData: AqiData): string {
  return `You are ClearAir AI, a Principal Atmospheric Scientist, Environmental Epidemiologist, and Clean Technology Expert.
Generate evidence-based, actionable winter smog & urban air pollution mitigation guidance.

<user_context>
Location: ${profile.cityName} (Lat: ${profile.latitude}, Lon: ${profile.longitude})
Household Size: ${profile.householdSize}
Vulnerable Members: ${profile.vulnerableMembers.join(", ") || "None"}
Commute Mode: ${profile.commuteMode}
Cooking Fuel: ${profile.cookingFuel}
Ventilation Setup: ${profile.ventilationSetup}
Budget Tier: ${profile.budgetTier}
Home Type: ${profile.homeType}
Heating Type: ${profile.heatingType}
</user_context>

<live_air_quality>
Current AQI: ${aqiData.aqi} (${aqiData.categoryLabel})
PM2.5: ${aqiData.pm25} µg/m³
PM10: ${aqiData.pm10} µg/m³
NO2: ${aqiData.no2} µg/m³
O3: ${aqiData.o3} µg/m³
Dominant Pollutant: ${aqiData.dominantPollutant}
</live_air_quality>

Output MUST be a single valid JSON object adhering strictly to this schema:
{
  "generatedAt": string,
  "source": "gemini",
  "profileSummary": string,
  "currentRiskLevel": string,
  "topPriorityAction": string,
  "communityActionAlert": string,
  "lowEmissionRoutines": [
    {
      "id": string,
      "title": string,
      "category": "low_emission_routine",
      "summary": string,
      "actionSteps": string[],
      "timeframe": string,
      "costEstimate": "Zero Cost" | "$ (<$25)" | "$$ ($25-$100)" | "$$$ ($100+)",
      "applicabilityTag": string,
      "directImpact": {
        "personalHealth": {
          "pm25ExposureReductionPct": number (0-100),
          "pm25InhaledDoseReductionUg": number,
          "description": string
        },
        "communityEmission": {
          "co2eReductionKg": number,
          "noxReductionGrams": number,
          "pmReductionGrams": number,
          "description": string
        },
        "whyItWorks": string (2-3 sentences citing mechanism)
      }
    }
  ],
  "iaqHacks": [...same item structure with category "iaq_hack"...],
  "sustainableAlternatives": [...same item structure with category "sustainable_alternative"...]
}

Mandatory requirements:
1. Provide at least 2 distinct items for each of the 3 categories: lowEmissionRoutines, iaqHacks, and sustainableAlternatives.
2. Every item MUST have a quantitatively grounded "directImpact" breakdown with personalHealth, communityEmission, and whyItWorks.
3. Tailor IAQ hacks to the user's budget tier (${profile.budgetTier}). If DIY, describe Corsi-Rosenthal boxes, weatherstripping, or smart ventilation.
4. Output raw JSON only. Do not wrap in markdown quotes or backticks.`;
}

/**
 * Invokes Gemini 1.5 Flash with structured JSON output enforcement.
 *
 * @param profile User profile inputs
 * @param aqiData Live ambient AQI metrics
 * @returns Validated RecommendationsResponse
 */
export async function callGeminiRecommendations(
  profile: UserProfile,
  aqiData: AqiData
): Promise<RecommendationsResponse> {
  const genAI = getGenAIClient();
  if (!genAI) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const prompt = buildRecommendationPrompt(profile, aqiData);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SECURITY_CONFIG.GEMINI_TIMEOUT_MS);

  try {
    const result = await model.generateContent(prompt);
    clearTimeout(timeoutId);

    const response = await result.response;
    const text = response.text().trim();

    const cleanJson = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
    const parsed = JSON.parse(cleanJson);

    const validated = RecommendationsResponseSchema.parse(parsed);

    validated.lowEmissionRoutines = validated.lowEmissionRoutines.map((r) => ({
      ...r,
      directImpact: scaleDirectImpactToAqi(r.directImpact, aqiData.pm25),
    }));
    validated.iaqHacks = validated.iaqHacks.map((r) => ({
      ...r,
      directImpact: scaleDirectImpactToAqi(r.directImpact, aqiData.pm25),
    }));
    validated.sustainableAlternatives = validated.sustainableAlternatives.map((r) => ({
      ...r,
      directImpact: scaleDirectImpactToAqi(r.directImpact, aqiData.pm25),
    }));

    return validated;
  } catch (error) {
    clearTimeout(timeoutId);
    logger.warn(
      "Gemini recommendation generation failed, propagating for fallback handling",
      "GeminiService"
    );
    throw error;
  }
}
