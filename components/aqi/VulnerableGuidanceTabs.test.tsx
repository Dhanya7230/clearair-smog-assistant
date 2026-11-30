import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VulnerableGuidanceTabs } from "./VulnerableGuidanceTabs";
import { getAqiCategory } from "@/lib/domain/aqi-standards";

describe("VulnerableGuidanceTabs Component", () => {
  const category = getAqiCategory(220); // Very Unhealthy

  it("renders all tabs and switches active guidance content", () => {
    render(<VulnerableGuidanceTabs category={category} />);

    // General tab is active by default
    expect(screen.getByText(category.generalHealthAdvice)).toBeInTheDocument();

    // Click Children tab
    const childrenTab = screen.getByRole("tab", { name: /Children/i });
    fireEvent.click(childrenTab);
    expect(screen.getByText(category.vulnerableGuidance.children)).toBeInTheDocument();

    // Click Asthma tab
    const asthmaTab = screen.getByRole("tab", { name: /Asthma & Respiratory/i });
    fireEvent.click(asthmaTab);
    expect(screen.getByText(category.vulnerableGuidance.asthma)).toBeInTheDocument();

    // Click Elderly tab
    const elderlyTab = screen.getByRole("tab", { name: /Seniors & Heart/i });
    fireEvent.click(elderlyTab);
    expect(screen.getByText(category.vulnerableGuidance.elderly)).toBeInTheDocument();

    // Click General tab back
    const generalTab = screen.getByRole("tab", { name: /General Public/i });
    fireEvent.click(generalTab);
    expect(screen.getByText(category.generalHealthAdvice)).toBeInTheDocument();
  });
});
