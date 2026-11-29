import { describe, it, expect } from "vitest";
import { GET } from "./route";
import { NextRequest } from "next/server";

describe("GET /api/aqi Route Handler", () => {
  it("should return 400 when lat/lon are missing or invalid", async () => {
    const req = new NextRequest("http://localhost:3000/api/aqi?lat=invalid&lon=77.2");
    const res = await GET(req);
    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json.error).toBe("Invalid coordinates");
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
  });
});

