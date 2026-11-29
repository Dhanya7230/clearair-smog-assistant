import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchAqiData } from "@/lib/api/aqi";

const AqiQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  name: z.string().optional().default("Selected Location"),
});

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
        { status: 400 }
      );
    }

    const { lat, lon, name } = parsed.data;
    const aqiData = await fetchAqiData(lat, lon, name);

    return NextResponse.json(aqiData, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=180",
      },
    });
  } catch (err) {
    console.error("AQI API Route Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Failed to retrieve AQI data" },
      { status: 500 }
    );
  }
}

