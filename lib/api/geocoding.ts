/**
 * Geocoding Service
 * Provides quick curated cities, Open-Meteo geocoding search, and reverse geocode matching.
 */

import { CityGeocodeResult } from "@/lib/ai/schemas";
import { API_ENDPOINTS, SECURITY_CONFIG } from "@/lib/constants";
import { logger } from "@/lib/logger";

export const CURATED_CITIES: CityGeocodeResult[] = [
  {
    id: "delhi",
    name: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    country: "India",
    countryCode: "IN",
    admin1: "Delhi",
  },
  {
    id: "beijing",
    name: "Beijing",
    latitude: 39.9042,
    longitude: 116.4074,
    country: "China",
    countryCode: "CN",
    admin1: "Beijing",
  },
  {
    id: "lahore",
    name: "Lahore",
    latitude: 31.5204,
    longitude: 74.3587,
    country: "Pakistan",
    countryCode: "PK",
    admin1: "Punjab",
  },
  {
    id: "saltlakecity",
    name: "Salt Lake City",
    latitude: 40.7608,
    longitude: -111.891,
    country: "United States",
    countryCode: "US",
    admin1: "Utah",
  },
  {
    id: "london",
    name: "London",
    latitude: 51.5074,
    longitude: -0.1278,
    country: "United Kingdom",
    countryCode: "GB",
    admin1: "England",
  },
  {
    id: "newyork",
    name: "New York",
    latitude: 40.7128,
    longitude: -74.006,
    country: "United States",
    countryCode: "US",
    admin1: "New York",
  },
  {
    id: "bangkok",
    name: "Bangkok",
    latitude: 13.7563,
    longitude: 100.5018,
    country: "Thailand",
    countryCode: "TH",
    admin1: "Bangkok",
  },
  {
    id: "milan",
    name: "Milan",
    latitude: 45.4642,
    longitude: 9.19,
    country: "Italy",
    countryCode: "IT",
    admin1: "Lombardy",
  },
  {
    id: "mexicocity",
    name: "Mexico City",
    latitude: 19.4326,
    longitude: -99.1332,
    country: "Mexico",
    countryCode: "MX",
    admin1: "CDMX",
  },
];

/**
 * Searches for cities matching query string against curated records and Open-Meteo Geocoding API.
 *
 * @param query Search query string
 * @returns Array of matching CityGeocodeResult items
 */
export async function searchCities(query: string): Promise<CityGeocodeResult[]> {
  const clean = query.trim().toLowerCase();
  if (!clean || clean.length < 2) {
    return CURATED_CITIES.slice(0, 5);
  }

  const matchedCurated = CURATED_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(clean) ||
      (c.country && c.country.toLowerCase().includes(clean)) ||
      (c.admin1 && c.admin1.toLowerCase().includes(clean))
  );

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SECURITY_CONFIG.EXTERNAL_FETCH_TIMEOUT_MS);

    const res = await fetch(
      `${API_ENDPOINTS.OPEN_METEO_GEOCODING}?name=${encodeURIComponent(
        clean
      )}&count=6&language=en&format=json`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = (await res.json()) as {
        results?: Array<{
          id: number;
          name: string;
          latitude: number;
          longitude: number;
          country?: string;
          country_code?: string;
          admin1?: string;
        }>;
      };

      if (data.results && data.results.length > 0) {
        const fetched = data.results.map((r) => ({
          id: r.id,
          name: r.name,
          latitude: r.latitude,
          longitude: r.longitude,
          country: r.country,
          countryCode: r.country_code,
          admin1: r.admin1,
        }));

        const combined = [...matchedCurated];
        for (const f of fetched) {
          if (
            !combined.some(
              (c) =>
                Math.abs(c.latitude - f.latitude) < 0.1 && Math.abs(c.longitude - f.longitude) < 0.1
            )
          ) {
            combined.push(f);
          }
        }
        return combined.slice(0, 8);
      }
    }
  } catch (err) {
    logger.warn("Geocoding fetch failed or timed out, returning local matches", "GeocodingService");
  }

  return matchedCurated.length > 0 ? matchedCurated : CURATED_CITIES.slice(0, 5);
}
