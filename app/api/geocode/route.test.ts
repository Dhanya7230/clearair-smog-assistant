import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";
import { NextRequest } from "next/server";
import * as geocodingApi from "@/lib/api/geocoding";

describe("GET /api/geocode", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns matching cities for a valid search query", async () => {
    const mockCities = [
      {
        id: 1,
        name: "New Delhi",
        latitude: 28.6139,
        longitude: 77.209,
        country: "India",
        admin1: "Delhi",
      },
    ];

    vi.spyOn(geocodingApi, "searchCities").mockResolvedValue(mockCities);

    const req = new NextRequest("http://localhost:3000/api/geocode?q=Delhi");
    const response = await GET(req);

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data).toHaveLength(1);
    expect(data[0].name).toBe("New Delhi");
    expect(response.headers.get("Cache-Control")).toContain("public");
  });

  it("handles empty or blank search query gracefully with fallback matches", async () => {
    const mockDefault = [
      {
        id: 1,
        name: "New Delhi",
        latitude: 28.6139,
        longitude: 77.209,
        country: "India",
      },
    ];
    vi.spyOn(geocodingApi, "searchCities").mockResolvedValue(mockDefault);

    const req = new NextRequest("http://localhost:3000/api/geocode?q=");
    const response = await GET(req);

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
  });

  it("returns 500 when geocoding service throws an exception", async () => {
    vi.spyOn(geocodingApi, "searchCities").mockRejectedValue(new Error("Network failure"));

    const req = new NextRequest("http://localhost:3000/api/geocode?q=UnknownCity");
    const response = await GET(req);

    expect(response.status).toBe(500);
    const data = await response.json();
    expect(data.error).toBe("Internal Server Error");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
