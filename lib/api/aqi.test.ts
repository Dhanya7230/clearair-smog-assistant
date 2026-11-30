import { describe, it, expect, vi, beforeEach } from "vitest";
import { getCoordinatesCacheKey, fetchAqiData } from "./aqi";

describe("AQI API Integration (lib/api/aqi.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("getCoordinatesCacheKey formats lat and lon to 2 decimal places", () => {
    const key = getCoordinatesCacheKey(28.6139, 77.209);
    expect(key).toBe("28.61_77.21");
  });

  it("fetchAqiData returns valid data from mock Open-Meteo response", async () => {
    const mockApiResponse = {
      current: {
        pm10: 120,
        pm2_5: 85,
        nitrogen_dioxide: 45,
        ozone: 30,
        us_aqi: 165,
      },
      hourly: {
        time: ["2026-11-30T00:00", "2026-11-30T01:00"],
        pm10: [110, 115],
        pm2_5: [80, 85],
        nitrogen_dioxide: [40, 42],
        ozone: [25, 28],
        us_aqi: [160, 165],
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockApiResponse),
    });

    const data = await fetchAqiData(28.6139, 77.209, "New Delhi");
    expect(data.locationName).toBe("New Delhi");
    expect(data.pm25).toBe(85);
    expect(data.hourly.length).toBe(2);
  });

  it("fetchAqiData falls back gracefully when external API fails", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network timeout"));

    const data = await fetchAqiData(35.6762, 139.6503, "Tokyo");
    expect(data).toBeDefined();
    expect(data.aqi).toBeGreaterThanOrEqual(0);
    expect(data.pm25).toBeGreaterThanOrEqual(0);
  });
});
