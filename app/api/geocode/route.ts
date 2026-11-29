import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchCities } from "@/lib/api/geocoding";
import { CACHE_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

const GeocodeQuerySchema = z.object({
  q: z.string().default(""),
});

/**
 * Handles city search and geocoding queries.
 * Validates query strings and returns matched cities.
 *
 * @param request NextRequest instance with query parameter `q`
 * @returns NextResponse with matched CityGeocodeResult array or error response
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = GeocodeQuerySchema.safeParse({
      q: searchParams.get("q") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid search query parameter" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const cities = await searchCities(parsed.data.q);
    return NextResponse.json(cities, {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_CONFIG.GEOCODE_REVALIDATE_SECONDS}, stale-while-revalidate=600`,
      },
    });
  } catch (err) {
    logger.error("Error searching geocoding locations", "GeocodeAPI", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Failed to search locations." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
