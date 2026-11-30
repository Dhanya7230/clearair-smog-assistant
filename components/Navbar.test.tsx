import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Navbar } from "./Navbar";
import { AqiData } from "@/lib/ai/schemas";

describe("Navbar Component", () => {
  const mockAqiData: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 220,
    category: "very_unhealthy",
    categoryLabel: "Very Unhealthy",
    pm25: 170.5,
    pm10: 240.2,
    no2: 65.0,
    o3: 35.0,
    dominantPollutant: "PM2.5",
    timestamp: "2026-11-23T08:00:00Z",
    hourly: [],
  };

  it("renders ClearAir branding and navigation actions", () => {
    render(
      <Navbar aqiData={mockAqiData} onOpenCard={vi.fn()} onOpenInfo={vi.fn()} />
    );

    expect(screen.getByText("Winter Smog AI")).toBeInTheDocument();
    expect(screen.getByText(/220/)).toBeInTheDocument();
    expect(screen.getByText("Action Card")).toBeInTheDocument();
  });

  it("triggers onOpenCard when Action Card button is clicked", () => {
    const handleCard = vi.fn();
    render(
      <Navbar aqiData={mockAqiData} onOpenCard={handleCard} onOpenInfo={vi.fn()} />
    );

    const cardButton = screen.getByRole("button", { name: /Open printable Neighborhood Action Card/i });
    fireEvent.click(cardButton);
    expect(handleCard).toHaveBeenCalledTimes(1);
  });

  it("triggers onOpenInfo when Information button is clicked", () => {
    const handleInfo = vi.fn();
    render(
      <Navbar aqiData={mockAqiData} onOpenCard={vi.fn()} onOpenInfo={handleInfo} />
    );

    const infoButton = screen.getByRole("button", { name: /About ClearAir & Epidemiological Standards/i });
    fireEvent.click(infoButton);
    expect(handleInfo).toHaveBeenCalledTimes(1);
  });
});
