import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AqiDashboard } from "./AqiDashboard";
import { AqiData } from "@/lib/ai/schemas";

describe("AqiDashboard Component", () => {
  const mockAqiData: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 285,
    category: "very_unhealthy",
    categoryLabel: "Very Unhealthy (Tier 5)",
    pm25: 165,
    pm10: 250,
    no2: 70,
    o3: 35,
    dominantPollutant: "pm25",
    timestamp: "2026-11-29T12:00:00Z",
    hourly: [
      {
        time: "2026-11-29T06:00:00Z",
        aqi: 310,
        pm25: 190,
        pm10: 280,
        no2: 80,
        o3: 20,
      },
      {
        time: "2026-11-29T14:00:00Z",
        aqi: 165,
        pm25: 85,
        pm10: 140,
        no2: 45,
        o3: 50,
      },
    ],
  };

  it("renders accessible loading skeleton when isLoading is true", () => {
    render(<AqiDashboard aqiData={null} isLoading={true} />);
    const section = screen.getByRole("region", { name: /live air quality dashboard/i });
    expect(section).toBeInTheDocument();
    expect(section).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders live air quality data, gauge, and pollutants correctly", () => {
    render(<AqiDashboard aqiData={mockAqiData} isLoading={false} />);

    expect(screen.getByText("New Delhi")).toBeInTheDocument();
    expect(screen.getByText("Very Unhealthy")).toBeInTheDocument();
    expect(screen.getByText("285")).toBeInTheDocument();
    expect(screen.getAllByText("165").length).toBeGreaterThan(0); // PM2.5 value
    expect(screen.getByText("250")).toBeInTheDocument(); // PM10 value
    expect(screen.getByText("70")).toBeInTheDocument(); // NO2 value
    expect(screen.getByText("35")).toBeInTheDocument(); // O3 value
  });

  it("renders 24-hour diurnal forecast chart and guidance tabs", () => {
    render(<AqiDashboard aqiData={mockAqiData} isLoading={false} />);

    expect(
      screen.getByText(/24-Hour Forecast & Inversion Dispersion Timing/i)
    ).toBeInTheDocument();
    expect(screen.getByText("General Public")).toBeInTheDocument();
    expect(screen.getByText("Children")).toBeInTheDocument();
    expect(screen.getByText(/Asthma & Respiratory/i)).toBeInTheDocument();
    expect(screen.getByText(/Seniors & Heart/i)).toBeInTheDocument();
  });
});
