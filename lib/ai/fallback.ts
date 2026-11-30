/**
 * Deterministic Rule-Based Recommendation Engine
 * Provides high-fidelity, evidence-grounded recommendations tailored to user profile and live AQI.
 * Used as primary engine or zero-latency graceful fallback when LLM API is unavailable.
 */

import { UserProfile, AqiData, RecommendationsResponse, RecommendationItem } from "./schemas";
import { scaleDirectImpactToAqi } from "@/lib/domain/impact-calculator";

export function generateDeterministicRecommendations(
  profile: UserProfile,
  aqiData: AqiData
): RecommendationsResponse {
  const isHighSmog = aqiData.aqi > 150;
  const isSevere = aqiData.aqi > 200;
  const hasChildren = profile.vulnerableMembers.includes("children");
  const hasAsthma = profile.vulnerableMembers.includes("asthma_respiratory");
  const hasElderly = profile.vulnerableMembers.includes("elderly");
  const isGasCooking = profile.cookingFuel === "natural_gas" || profile.cookingFuel === "lpg";
  const isDiyBudget = profile.budgetTier === "diy_ultra_low_cost";
  const isCarCommuter =
    profile.commuteMode === "drive_alone_petrol" || profile.commuteMode === "drive_alone_diesel";

  // 1. Low-Emission Daily Routines
  const lowEmissionRoutines: RecommendationItem[] = [];

  // Routine 1: Outdoor Timing
  if (isHighSmog) {
    lowEmissionRoutines.push({
      id: "routine-time-shift",
      title: "Shift Essential Outdoor Activities to Early Afternoon (1:00 PM – 3:30 PM)",
      category: "low_emission_routine",
      summary:
        "Avoid peak morning and evening thermal inversion windows where pollution concentrates near the ground.",
      actionSteps: [
        "Reschedule morning walks, errands, or outdoor play from 7:00–9:30 AM to 1:00–3:30 PM.",
        "Keep doors and windows sealed until after midday solar heating begins dispersing ground smog.",
        hasChildren
          ? "Ensure children remain in indoor activity rooms during morning school drop-off hours."
          : "Keep travel windows compressed during peak inversion hours.",
      ],
      timeframe: "Daily (1:00 PM - 3:30 PM)",
      costEstimate: "Zero Cost",
      applicabilityTag: hasAsthma ? "Essential for Respiratory Defense" : "Peak Smog Avoidance",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 54,
            pm25InhaledDoseReductionUg: 38.5,
            description:
              "Reduces peak alveolar particulate deposition by shifting physical activity outside the ground-level stagnation window.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Personal exposure mitigation without active community emissions.",
          },
          whyItWorks:
            "Overnight nocturnal boundary layer compression traps vehicle exhaust and heating smoke within 100 meters of the surface. Daytime solar heating breaks this inversion by early afternoon, expanding the planetary mixing layer and cutting ground PM2.5 by 40–60%.",
        },
        aqiData.pm25
      ),
    });
  } else {
    lowEmissionRoutines.push({
      id: "routine-moderate-schedule",
      title: "Schedule Outdoor Exercise During Hourly AQI Dips",
      category: "low_emission_routine",
      summary:
        "Monitor live midday wind dispersion to conduct outdoor exercise with minimal pulmonary burden.",
      actionSteps: [
        "Check ClearAir hourly forecast for minimum PM2.5 inflection points (typically 12 PM - 3 PM).",
        "Maintain moderate aerobic intensity rather than high-intensity sprints.",
        "Rinse nasal passages with sterile saline post-exercise to clear coarse particulates.",
      ],
      timeframe: "Daily (Midday)",
      costEstimate: "Zero Cost",
      applicabilityTag: "Optimal Timing",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 35,
            pm25InhaledDoseReductionUg: 18.2,
            description: "Avoids higher morning concentration peaks during respiratory exertion.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Exposure reduction routine.",
          },
          whyItWorks:
            "High-intensity physical exertion elevates respiratory minute volume by 4-6x. Performing cardio when ambient particulate concentrations are at their diurnal low drastically minimizes total inhaled particulate mass.",
        },
        aqiData.pm25
      ),
    });
  }

  // Routine 2: Commute / Travel Swap
  if (isCarCommuter) {
    lowEmissionRoutines.push({
      id: "routine-commute-swap",
      title: "Implement 2-Day Neighborhood Carpool or Metro Rail Transit Swap",
      category: "low_emission_routine",
      summary:
        "Cut solo vehicular miles to decrease regional tailpipe NOx and particulate concentrations.",
      actionSteps: [
        "Coordinate with 2-3 neighborhood coworkers to pool rides for daily 15+ km commutes.",
        "Set cabin air recirculation to 'ON' inside vehicles to filter out 70% of roadway ultrafine particles.",
        "Use electrified metro or passenger rail for high-traffic corridor travel.",
      ],
      timeframe: "Weekdays (Commute Hours)",
      costEstimate: "Zero Cost",
      applicabilityTag: "Community Emission Reducer",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 28,
          pm25InhaledDoseReductionUg: 14.5,
          description:
            "Recirculated cabin air and reduced highway gridlock exposure lower in-transit particulate inhalation.",
        },
        communityEmission: {
          co2eReductionKg: 3.4,
          noxReductionGrams: 5.6,
          pmReductionGrams: 0.45,
          description:
            "Avoids 18 km of single-occupancy internal combustion combustion emissions and brake-dust generation.",
        },
        whyItWorks:
          "Internal combustion vehicles emit heavy loads of nitrogen oxides and fine soot in stop-and-go congestion. Passenger pooling decreases per-capita emissions by 66% while cabin recirculation prevents roadway ultrafine penetration.",
      },
    });
  } else {
    lowEmissionRoutines.push({
      id: "routine-respirator-commute",
      title: "Wear Certified N95/FFP2 Respirator with Headstraps During Active Transit",
      category: "low_emission_routine",
      summary: "Block fine soot and hazardous aerosols during pedestrian and public transit legs.",
      actionSteps: [
        "Fit an N95 respirator with a tight perimeter seal over the bridge of your nose before stepping outdoors.",
        "Avoid ear-loop cloth masks which suffer >50% perimeter air leakage.",
        "Store respirator in a clean, breathable paper bag between commutes.",
      ],
      timeframe: "During All Outdoor Transit",
      costEstimate: "$ (<$25)",
      applicabilityTag: hasAsthma ? "Crucial Asthma Shield" : "High Protection",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 92,
            pm25InhaledDoseReductionUg: 46.2,
            description: "Cuts inhaled fine aerosol dose by over 90% along traffic arteries.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Personal protective measure.",
          },
          whyItWorks:
            "Certified electrostatically charged meltblown polypropylene filters capture particles down to 0.1 microns with high efficiency through Brownian diffusion, inertial impaction, and electrostatic capture.",
        },
        aqiData.pm25
      ),
    });
  }

  // 2. Indoor Air Quality (IAQ) Hacks
  const iaqHacks: RecommendationItem[] = [];

  // Hack 1: DIY Corsi-Rosenthal Box or HEPA Sanctuary
  if (isDiyBudget) {
    iaqHacks.push({
      id: "iaq-corsi-rosenthal-box",
      title: "Construct a High-CADR Corsi-Rosenthal Filter Box for Under $45",
      category: "iaq_hack",
      summary:
        "Assemble a high-performance DIY air purifier using a 20-inch box fan and MERV-13 furnace filters.",
      actionSteps: [
        "Purchase one 20-inch box fan and four 20x20x1 or 20x20x2 MERV-13 filters.",
        "Form a cube with the 4 filters (arrows pointing inward) and tape edges tightly with duct or gaffer tape.",
        "Place fan on top blowing upward, and add a circular cardboard shroud to reduce corner airflow backflow by 20%.",
        "Run on medium speed continuously in the bedroom or living room.",
      ],
      timeframe: "Immediate 30-Minute Setup",
      costEstimate: "$$ ($25-$100)",
      applicabilityTag: "High-CADR DIY Champion",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 82,
            pm25InhaledDoseReductionUg: 58.4,
            description:
              "Reduces bedroom particulate levels from dangerous ambient infiltration down to clean-room standards.",
          },
          communityEmission: {
            co2eReductionKg: 0.15,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Consumes only ~45W of standard electricity, delivering >450 CFM CADR.",
          },
          whyItWorks:
            "A 4-filter Corsi-Rosenthal box provides massive surface area with low pressure drop across the fan, achieving 5 to 7 clean Air Changes per Hour (ACH) comparable to $600 commercial purifiers.",
        },
        aqiData.pm25
      ),
    });
  } else {
    iaqHacks.push({
      id: "iaq-hepa-sanctuary-placement",
      title: "Establish a Clean-Air Sleeping Sanctuary with Strategic HEPA Placement",
      category: "iaq_hack",
      summary: "Position true HEPA filtration 3 feet from bed headboards and eliminate door gaps.",
      actionSteps: [
        "Place HEPA purifier elevated 1-2 feet off the ground, oriented toward the breathing zone of sleeping occupants.",
        "Keep bedroom door and windows closed while running unit on medium-high setting overnight.",
        "Install foam draft seals along window sashes and a flexible rubber door sweep.",
      ],
      timeframe: "Continuous (Bedtime)",
      costEstimate: "$$ ($25-$100)",
      applicabilityTag: hasChildren || hasElderly ? "Vulnerable Group Sanctuary" : "Sleep Health",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 79,
            pm25InhaledDoseReductionUg: 52.0,
            description:
              "Protects respiratory tract during the critical 8-hour sleeping recovery phase.",
          },
          communityEmission: {
            co2eReductionKg: 0.1,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Energy-efficient targeted filtration.",
          },
          whyItWorks:
            "Humans spend 30-35% of their lives in bedrooms. True HEPA filters capture 99.97% of 0.3-micron particles. Placing the purifier in the breathing plume prevents nocturnal pulmonary inflammation.",
        },
        aqiData.pm25
      ),
    });
  }

  // Hack 2: Cooking & Ventilation Protocol
  if (isGasCooking) {
    iaqHacks.push({
      id: "iaq-cooking-exhaust-management",
      title: "Pre-Venting & Back-Burner Cooking Protocol",
      category: "iaq_hack",
      summary: "Prevent hazardous indoor spikes of NO2, CO, and ultrafine cooking aerosols.",
      actionSteps: [
        "Turn on kitchen range exhaust fan 2 minutes BEFORE igniting gas burners, and let run 5 minutes after cooking.",
        "Cook predominantly on back burners where range hood capture efficiency exceeds 80% (vs 40% on front burners).",
        "Keep pots tightly covered with lids to reduce aerosolized oil droplet dispersion.",
      ],
      timeframe: "During Every Meal Preparation",
      costEstimate: "Zero Cost",
      applicabilityTag: hasChildren
        ? "Essential for Pediatric Asthma Prevention"
        : "Zero-Cost IAQ Hack",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 62,
          pm25InhaledDoseReductionUg: 28.5,
          description:
            "Prevents indoor NO2 and ultrafine particle spikes that frequently surpass WHO 1-hour air quality guidelines.",
        },
        communityEmission: {
          co2eReductionKg: 0.25,
          noxReductionGrams: 4.8,
          pmReductionGrams: 0.18,
          description: "Captures and minimizes cooking byproducts and volatile organic compounds.",
        },
        whyItWorks:
          "Unvented gas stoves generate nitrogen dioxide concentrations often exceeding 200 ppb in living areas. Back-burner hood drafting creates negative pressure vortices that evacuate combustion pollutants before they disperse into living zones.",
      },
    });
  } else {
    iaqHacks.push({
      id: "iaq-window-cross-ventilation-timing",
      title: "Controlled Burst Ventilation During Afternoon Smog Dips",
      category: "iaq_hack",
      summary: "Flush indoor CO2 buildup without admitting peak outdoor particulate mass.",
      actionSteps: [
        "Never open windows between 6:00-10:00 AM or 7:00-11:00 PM during temperature inversion peaks.",
        "Perform a 10-minute 'burst ventilation' at 2:00 PM when solar heating maximizes atmospheric dilution.",
        "Run indoor purifiers on maximum boost for 20 minutes immediately following window closure.",
      ],
      timeframe: "Daily at 2:00 PM",
      costEstimate: "Zero Cost",
      applicabilityTag: "CO2 vs PM2.5 Balance",
      directImpact: scaleDirectImpactToAqi(
        {
          personalHealth: {
            pm25ExposureReductionPct: 40,
            pm25InhaledDoseReductionUg: 21.0,
            description:
              "Prevents 45 µg/m³ of ambient particulate influx compared to unrestricted open windows.",
          },
          communityEmission: {
            co2eReductionKg: 0,
            noxReductionGrams: 0,
            pmReductionGrams: 0,
            description: "Zero emission protocol.",
          },
          whyItWorks:
            "Brief cross-ventilation exchanges stale air (reducing CO2 below 800 ppm to maintain cognitive sharpness) while short duration minimizes total mass of settled outdoor fine particulates, which purifiers rapidly scrub.",
        },
        aqiData.pm25
      ),
    });
  }

  // 3. Sustainable Alternatives
  const sustainableAlternatives: RecommendationItem[] = [];

  // Alternative 1: Heating & Biomass Swaps
  if (profile.heatingType === "wood_stove_fireplace" || isSevere) {
    sustainableAlternatives.push({
      id: "sustainable-eliminate-wood-burning",
      title: "Mothball Fireplaces and Deploy Infrared / Heat Pump Zoning",
      category: "sustainable_alternative",
      summary:
        "Halt wood and charcoal burning to remove the single largest neighborhood particulate source.",
      actionSteps: [
        "Seal fireplace damper tightly with an inflatable chimney draft stopper.",
        "Use electric heat pumps or focused infrared ceramic space heaters in occupied rooms only.",
        "Advocate with neighborhood associations for a community zero-wood-burning pact during winter inversions.",
      ],
      timeframe: "Winter Season",
      costEstimate: "$ (<$25)",
      applicabilityTag: "High Community Impact",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 68,
          pm25InhaledDoseReductionUg: 45.0,
          description:
            "Eliminates direct indoor leakage of carcinogenic creosote and polycyclic aromatic hydrocarbons.",
        },
        communityEmission: {
          co2eReductionKg: 12.8,
          noxReductionGrams: 24.5,
          pmReductionGrams: 88.0,
          description:
            "A single wood-burning evening avoided eliminates the particulate equivalent of driving a diesel vehicle 500 km.",
        },
        whyItWorks:
          "Wood combustion generates hundreds of times more fine particles (PM2.5) per unit of heat than clean electric heating, contributing up to 60-80% of local winter urban smog plumes.",
      },
    });
  } else {
    sustainableAlternatives.push({
      id: "sustainable-smart-setback-thermal-curtains",
      title: "Smart Thermostat Setback & Honeycomb Insulating Drapes",
      category: "sustainable_alternative",
      summary: "Reduce boiler load and chimney emissions through passive thermal retention.",
      actionSteps: [
        "Lower overnight heating setpoint by 2°C (from 21°C to 19°C), utilizing layered blankets.",
        "Install insulated cellular shades or close heavy thermal curtains at 4:30 PM sunset.",
        "Bleed air from hydronic radiators to maximize heat transfer efficiency.",
      ],
      timeframe: "Daily (Evening)",
      costEstimate: "$ (<$25)",
      applicabilityTag: "Energy & Carbon Saver",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 15,
          pm25InhaledDoseReductionUg: 6.8,
          description: "Prevents localized boiler exhaust downdrafts near home air intakes.",
        },
        communityEmission: {
          co2eReductionKg: 3.8,
          noxReductionGrams: 6.2,
          pmReductionGrams: 0.12,
          description:
            "Cuts household natural gas or fuel oil combustion by 12% across cold weather periods.",
        },
        whyItWorks:
          "Each 1°C reduction in indoor heating temperature yields a 6-8% reduction in fuel consumption, directly lowering neighborhood chimney NOx and particulate release during dense winter inversion nights.",
      },
    });
  }

  // Alternative 2: Cooking Fuel Swap
  if (isGasCooking) {
    sustainableAlternatives.push({
      id: "sustainable-portable-induction-cooktop",
      title: "Adopt a Portable Single-Burner Induction Cooktop for Daily Simmering",
      category: "sustainable_alternative",
      summary: "Electrify 80% of routine cooking with a 1800W plug-in induction unit.",
      actionSteps: [
        "Place a portable induction unit next to existing stove for boiling water, soups, and daily grain cooking.",
        "Use ferromagnetic stainless steel or cast iron cookware for rapid electromagnetic heat transfer.",
        "Reduce gas burner duty cycles by 75%, preserving indoor air quality.",
      ],
      timeframe: "Daily Cooking Routine",
      costEstimate: "$$ ($25-$100)",
      applicabilityTag: hasAsthma ? "Childhood Asthma Prevention" : "Electrification Milestone",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 45,
          pm25InhaledDoseReductionUg: 21.0,
          description:
            "Completely eliminates gas combustion byproducts (NO2, CO, benzene, ultrafine soot) in the kitchen.",
        },
        communityEmission: {
          co2eReductionKg: 0.95,
          noxReductionGrams: 9.8,
          pmReductionGrams: 0.08,
          description: "Zero onsite fossil fuel combustion emissions during meal preparation.",
        },
        whyItWorks:
          "Induction operates at ~85-90% thermodynamic efficiency (vs ~35-40% for open gas flames), converting clean electrical grid energy directly into cookware heat with zero onsite gas combustion.",
      },
    });
  } else {
    sustainableAlternatives.push({
      id: "sustainable-active-micro-mobility",
      title: "Electrified Micro-Mobility for Short Local Errands (<3 km)",
      category: "sustainable_alternative",
      summary:
        "Replace cold-engine automobile trips with e-bike or e-scooter travel wearing an N95 mask.",
      actionSteps: [
        "Substitute car trips under 3 km with e-bike or walking during afternoon low-AQI hours.",
        "Avoid cold-start vehicle trips which emit 5x the normal pollutants per kilometer.",
        "Always wear a certified particulate respirator when traveling alongside motor vehicle traffic.",
      ],
      timeframe: "Weekly Errands",
      costEstimate: "Zero Cost",
      applicabilityTag: "Zero Cold-Start Pollution",
      directImpact: {
        personalHealth: {
          pm25ExposureReductionPct: 22,
          pm25InhaledDoseReductionUg: 10.5,
          description:
            "Reduced exposure time when combined with N95 filtration along side streets.",
        },
        communityEmission: {
          co2eReductionKg: 1.6,
          noxReductionGrams: 3.4,
          pmReductionGrams: 0.22,
          description: "Eliminates vehicle cold-start catalytic converter warmup phase emissions.",
        },
        whyItWorks:
          "Catalytic converters require 5-10 minutes to reach operating temperatures (>300°C). Short automobile trips emit massive pulses of unburned hydrocarbons and carbon monoxide that micro-mobility completely prevents.",
      },
    });
  }

  const topPriorityAction = isHighSmog
    ? isDiyBudget
      ? "Build and run your DIY Corsi-Rosenthal box fan filter immediately in the bedroom, and shift outdoor activities to 1:00–3:30 PM."
      : "Establish a sealed clean-air bedroom sanctuary with continuous HEPA filtration, and reschedule outdoor exertion to early afternoon."
    : "Check hourly AQI forecast to time your outdoor activities during midday atmospheric mixing dips.";

  const communityActionAlert = isHighSmog
    ? `Hazardous winter smog inversion active in ${profile.cityName} (AQI ${aqiData.aqi}). Protect children and seniors indoors, halt all open biomass burning, and combine essential vehicle trips.`
    : `Air quality in ${profile.cityName} is currently ${aqiData.categoryLabel} (AQI ${aqiData.aqi}). Maintain smart ventilation timing and support community anti-idling efforts.`;

  return {
    generatedAt: new Date().toISOString(),
    source: "deterministic_fallback",
    profileSummary: `${profile.householdSize}-person household in ${profile.cityName} with ${profile.budgetTier.replace(/_/g, " ")} budget tier.`,
    currentRiskLevel: `${aqiData.categoryLabel} (AQI ${aqiData.aqi}, PM2.5 ${Math.round(aqiData.pm25)} µg/m³)`,
    topPriorityAction,
    communityActionAlert,
    lowEmissionRoutines,
    iaqHacks,
    sustainableAlternatives,
  };
}
