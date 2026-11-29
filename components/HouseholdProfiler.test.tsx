import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { HouseholdProfiler } from "./HouseholdProfiler";
import { UserProfile } from "@/lib/ai/schemas";

describe("HouseholdProfiler Component", () => {
  const initialProfile: UserProfile = {
    cityName: "Salt Lake City",
    latitude: 40.7608,
    longitude: -111.891,
    householdSize: 2,
    vulnerableMembers: ["asthma_respiratory"],
    commuteMode: "drive_alone_petrol",
    cookingFuel: "natural_gas",
    ventilationSetup: "window_only",
    budgetTier: "diy_ultra_low_cost",
    homeType: "apartment_high_rise",
    heatingType: "gas_furnace",
  };

  it("renders with initial profile values and accessible labels", () => {
    render(
      <HouseholdProfiler
        initialProfile={initialProfile}
        onProfileSubmit={vi.fn()}
        isLoadingRecommendations={false}
      />
    );

    expect(screen.getByText("Household & Lifestyle Profiler")).toBeInTheDocument();
    expect(screen.getByLabelText("Household Members")).toHaveValue(2);
    expect(screen.getByRole("checkbox", { name: /Asthma/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );
  });

  it("allows updating household size and toggling vulnerable members", () => {
    const handleSubmit = vi.fn();
    render(
      <HouseholdProfiler
        initialProfile={initialProfile}
        onProfileSubmit={handleSubmit}
        isLoadingRecommendations={false}
      />
    );

    // Change household size
    const sizeInput = screen.getByLabelText("Household Members");
    fireEvent.change(sizeInput, { target: { value: "4" } });
    expect(sizeInput).toHaveValue(4);

    // Toggle children
    const childrenBtn = screen.getByRole("checkbox", { name: /Children/i });
    expect(childrenBtn).toHaveAttribute("aria-checked", "false");
    fireEvent.click(childrenBtn);
    expect(childrenBtn).toHaveAttribute("aria-checked", "true");

    // Submit form
    const submitBtn = screen.getByRole("button", {
      name: /Update Profile & Generate Recommendations/i,
    });
    fireEvent.click(submitBtn);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    const submitted = (handleSubmit.mock.calls[0] as [UserProfile])[0];
    expect(submitted.householdSize).toBe(4);
    expect(submitted.vulnerableMembers).toContain("children");
    expect(submitted.vulnerableMembers).toContain("asthma_respiratory");
  });
});
