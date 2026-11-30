import { describe, it, expect, vi, beforeEach } from "vitest";
import { searchCities, CURATED_CITIES } from "./geocoding";

describe("Geocoding Service (lib/api/geocoding.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns curated cities when query is empty or short", async () => {
    const results = await searchCities("");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.name).toBe("New Delhi");
  });

  it("matches curated cities locally by substring", async () => {
    const results = await searchCities("Beijing");
    expect(results.some((c) => c.name === "Beijing")).toBe(true);
  });

  it("fetches external cities when query does not match curated list", async () => {
    const mockExternal = {
      results: [
        {
          id: 101,
          name: "Toronto",
          latitude: 43.6532,
          longitude: -79.3832,
          country: "Canada",
          country_code: "CA",
          admin1: "Ontario",
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockExternal),
    });

    const results = await searchCities("Toronto");
    expect(results.length).toBe(1);
    expect(results[0]?.name).toBe("Toronto");
    expect(results[0]?.country).toBe("Canada");
  });

  it("falls back to curated list if external geocode fails", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("External API DNS failure"));

    const results = await searchCities("NonExistentCityQuery");
    expect(results.length).toBe(Math.min(5, CURATED_CITIES.length));
  });
});
