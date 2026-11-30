import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";
import { NextRequest } from "next/server";
import * as aqiApi from "@/lib/api/aqi";

describe("GET /api/aqi Route Handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should return 400 when lat/lon are missing or invalid", async () => {
    const req = new NextRequest("http://localhost:3000/api/aqi?lat=invalid&lon=77.2");
    const res = await GET(req);
    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json.error).toBe("Invalid coordinates");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("should return 200 with calibrated AQI data when valid lat/lon are provided", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/aqi?lat=28.6139&lon=77.2090&name=New%20Delhi"
    );
    const res = await GET(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.aqi).toBeGreaterThanOrEqual(0);
    expect(json.pm25).toBeGreaterThanOrEqual(0);
    expect(json.category).toBeDefined();
    expect(json.locationName).toBe("New Delhi");
    expect(res.headers.get("Cache-Control")).toContain("public");
  });

  it("should return 500 when fetchAqiData throws an unhandled exception", async () => {
    vi.spyOn(aqiApi, "fetchAqiData").mockRejectedValue(new Error("Database offline"));

    const req = new NextRequest("http://localhost:3000/api/aqi?lat=28.6139&lon=77.2090");
    const res = await GET(req);
    expect(res.status).toBe(500);

    const json = await res.json();
    expect(json.error).toBe("Internal Server Error");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
