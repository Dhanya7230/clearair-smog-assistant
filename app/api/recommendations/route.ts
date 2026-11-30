import { NextRequest, NextResponse } from "next/server";
import { RecommendationsRequestSchema } from "@/lib/ai/schemas";
import { getPersonalizedRecommendations } from "@/lib/ai/service";
import { checkRateLimit } from "@/lib/api/rate-limiter";
import { SECURITY_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

/**
 * Handles personalized recommendations requests.
 * Validates request payload size, client rate limits, and structured inputs.
 *
 * @param request NextRequest instance
 * @returns NextResponse with generated recommendations or sanitized error
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Request Body Size Limit Check (Security Hardening)
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > SECURITY_CONFIG.MAX_REQUEST_BODY_BYTES) {
      return NextResponse.json(
        {
          error: "Payload Too Large",
          message: `Request body exceeds maximum allowed size of ${SECURITY_CONFIG.MAX_REQUEST_BODY_BYTES} bytes.`,
        },
        {
          status: 413,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    // 2. Server-side Rate Limiting (Sliding Window)
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor ? (forwardedFor.split(",")[0]?.trim() ?? "127.0.0.1") : "127.0.0.1";

    const rateCheck = checkRateLimit(
      ip,
      SECURITY_CONFIG.RATE_LIMIT_MAX_REQUESTS,
      SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS
    );

    if (!rateCheck.success) {
      logger.warn(`Rate limit exceeded for IP: ${ip}`, "RecommendationsAPI");
      return NextResponse.json(
        {
          error: "Too Many Requests",
          message:
            "Rate limit exceeded. Please wait a moment before requesting new recommendations.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateCheck.resetMs / 1000).toString(),
            "X-RateLimit-Limit": rateCheck.limit.toString(),
            "X-RateLimit-Remaining": "0",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // 3. Strict Input Parsing & Validation with Zod
    const rawText = await request.text().catch(() => "");
    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Bad Request", message: "Missing request body" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (rawText.length > SECURITY_CONFIG.MAX_REQUEST_BODY_BYTES) {
      return NextResponse.json(
        { error: "Payload Too Large", message: "Request body exceeds allowed size limit." },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }

    let jsonBody: unknown;
    try {
      jsonBody = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Bad Request", message: "Malformed JSON payload" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = RecommendationsRequestSchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid Request Payload",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { profile, aqiData } = parsed.data;

    // 4. Generate recommendations (Gemini LLM with deterministic fallback)
    const recommendations = await getPersonalizedRecommendations(profile, aqiData);

    return NextResponse.json(recommendations, {
      status: 200,
      headers: {
        "X-RateLimit-Limit": rateCheck.limit.toString(),
        "X-RateLimit-Remaining": rateCheck.remaining.toString(),
      },
    });
  } catch (err) {
    logger.error("Unexpected error in recommendations route handler", "RecommendationsAPI", err);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: "An unexpected error occurred while generating recommendations.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
