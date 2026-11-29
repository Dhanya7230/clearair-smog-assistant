import { NextRequest, NextResponse } from "next/server";
import { RecommendationsRequestSchema } from "@/lib/ai/schemas";
import { getPersonalizedRecommendations } from "@/lib/ai/service";
import { checkRateLimit } from "@/lib/api/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // 1. Server-side Rate Limiting (Section 4.B)
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0]?.trim() ?? "127.0.0.1" : "127.0.0.1";
    
    const rateCheck = checkRateLimit(ip, 30, 60 * 1000);
    if (!rateCheck.success) {
      return NextResponse.json(
        {
          error: "Too Many Requests",
          message: "Rate limit exceeded. Please wait a moment before requesting new recommendations.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateCheck.resetMs / 1000).toString(),
            "X-RateLimit-Limit": rateCheck.limit.toString(),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    // 2. Strict Input Validation with Zod
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Bad Request", message: "Missing JSON request body" },
        { status: 400 }
      );
    }

    const parsed = RecommendationsRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid Request Payload",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { profile, aqiData } = parsed.data;

    // 3. Generate recommendations (Gemini LLM with deterministic fallback)
    const recommendations = await getPersonalizedRecommendations(profile, aqiData);

    return NextResponse.json(recommendations, {
      status: 200,
      headers: {
        "X-RateLimit-Limit": rateCheck.limit.toString(),
        "X-RateLimit-Remaining": rateCheck.remaining.toString(),
      },
    });
  } catch (err) {
    console.error("Recommendations API Route Error:", err);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: "An unexpected error occurred while generating recommendations",
      },
      { status: 500 }
    );
  }
}

