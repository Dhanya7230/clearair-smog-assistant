import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchCities } from "@/lib/api/geocoding";

const GeocodeQuerySchema = z.object({
  q: z.string().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = GeocodeQuerySchema.safeParse({
      q: searchParams.get("q") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid search query parameter" },
        { status: 400 }
      );
    }

    const cities = await searchCities(parsed.data.q);
    return NextResponse.json(cities, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("Geocode API Route Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Failed to search locations" },
      { status: 500 }
    );
  }
}

