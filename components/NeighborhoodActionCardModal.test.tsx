import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NeighborhoodActionCardModal } from "./NeighborhoodActionCardModal";
import { AqiData } from "@/lib/ai/schemas";

describe("NeighborhoodActionCardModal Component", () => {
  const mockAqiData: AqiData = {
    locationName: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    aqi: 320,
    pm25: 195,
    pm10: 310,
    no2: 85,
    o3: 40,
    category: "hazardous",
    categoryLabel: "Hazardous (Tier 6)",
    dominantPollutant: "pm25",
    timestamp: "2026-11-29T12:00:00Z",
    hourly: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
    window.print = vi.fn();
  });

  it("does not render into the DOM when isOpen is false", () => {
    const { container } = render(
      <NeighborhoodActionCardModal
        aqiData={mockAqiData}
        isOpen={false}
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders modal dialog, title, and action card details when open", () => {
    render(
      <NeighborhoodActionCardModal
        aqiData={mockAqiData}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      screen.getByText("ClearAir Neighborhood Action Card")
    ).toBeInTheDocument();
    expect(screen.getByText("320")).toBeInTheDocument();
    expect(
      screen.getByText(/Top 3 High-Impact Community Actions/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Emergency Household Air Safety Checklist/i)
    ).toBeInTheDocument();
  });

  it("copies alert text to clipboard when clicking copy button", () => {
    render(
      <NeighborhoodActionCardModal
        aqiData={mockAqiData}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    const copyBtn = screen.getByRole("button", { name: /Copy Alert Text/i });
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Copied Alert")).toBeInTheDocument();
  });

  it("triggers window.print when clicking print card button", () => {
    render(
      <NeighborhoodActionCardModal
        aqiData={mockAqiData}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    const printBtn = screen.getByRole("button", { name: /Print Card/i });
    fireEvent.click(printBtn);

    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when close button is clicked or Escape key pressed", () => {
    const handleClose = vi.fn();
    render(
      <NeighborhoodActionCardModal
        aqiData={mockAqiData}
        isOpen={true}
        onClose={handleClose}
      />
    );

    const closeBtn = screen.getByLabelText(/close action card modal/i);
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
