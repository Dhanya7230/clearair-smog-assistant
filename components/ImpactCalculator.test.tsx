import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ImpactCalculator } from "./ImpactCalculator";

describe("ImpactCalculator Component", () => {
  it("renders with cumulative metrics and epidemiological equivalencies", () => {
    const handleToggle = vi.fn();
    render(
      <ImpactCalculator
        adoptedHabitIds={["shift-outdoor-exercise", "diy-corsi-rosenthal"]}
        onToggleHabit={handleToggle}
      />
    );

    expect(screen.getByText(/What-If/i)).toBeInTheDocument();
    expect(screen.getByText("PM2.5 Inhalation Avoided")).toBeInTheDocument();
    expect(screen.getByText(/Cigarettes of PM2.5 Inhalation Avoided/i)).toBeInTheDocument();
    expect(screen.getByText(/Tree-Days of CO₂ Sequestration/i)).toBeInTheDocument();
  });

  it("allows switching timeframe between daily, weekly, and monthly", () => {
    const handleToggle = vi.fn();
    render(
      <ImpactCalculator
        adoptedHabitIds={["shift-outdoor-exercise"]}
        onToggleHabit={handleToggle}
      />
    );

    const dailyBtn = screen.getByRole("radio", { name: /daily/i });
    const monthlyBtn = screen.getByRole("radio", { name: /monthly/i });

    fireEvent.click(dailyBtn);
    expect(dailyBtn).toHaveAttribute("aria-checked", "true");

    fireEvent.click(monthlyBtn);
    expect(monthlyBtn).toHaveAttribute("aria-checked", "true");
  });

  it("calls onToggleHabit when checking or unchecking a habit", () => {
    const handleToggle = vi.fn();
    render(
      <ImpactCalculator
        adoptedHabitIds={["shift-outdoor-exercise"]}
        onToggleHabit={handleToggle}
      />
    );

    const shiftExerciseCheckbox = screen.getByLabelText(/Shift Exercise from Morning Rush/i);
    fireEvent.click(shiftExerciseCheckbox);

    expect(handleToggle).toHaveBeenCalledWith("shift-outdoor-exercise");
  });
});

