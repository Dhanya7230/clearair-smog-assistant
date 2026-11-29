import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchAqiData } from "@/lib/api/aqi";
import { CACHE_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

const AqiQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  name: z.string().optional().default("Selected Location"),
});

/**
 * Handles GET requests to retrieve real-time air quality index data.
 * Validates geographic coordinate inputs and returns cached or fetched AQI metrics.
 *
 * @param request NextRequest instance with query parameters `lat`, `lon`, and `name`
 * @returns NextResponse with AqiData JSON or sanitized error response
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = AqiQuerySchema.safeParse({
      lat: searchParams.get("lat"),
      lon: searchParams.get("lon"),
      name: searchParams.get("name") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid coordinates",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { lat, lon, name } = parsed.data;
    const aqiData = await fetchAqiData(lat, lon, name);

    return NextResponse.json(aqiData, {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_CONFIG.AQI_REVALIDATE_SECONDS}, stale-while-revalidate=180`,
      },
    });
  } catch (err) {
    logger.error("Error retrieving AQI data", "AqiAPI", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Failed to retrieve AQI data." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
