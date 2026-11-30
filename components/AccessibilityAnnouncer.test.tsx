import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { AccessibilityProvider, useAccessibilityAnnouncer } from "./AccessibilityAnnouncer";

function TestConsumer() {
  const { announce } = useAccessibilityAnnouncer();
  return (
    <button type="button" onClick={() => announce("High pollution alert")}>
      Trigger Announcement
    </button>
  );
}

describe("AccessibilityAnnouncer Component", () => {
  it("provides live region and announces dynamic updates", async () => {
    vi.useFakeTimers();

    render(
      <AccessibilityProvider>
        <TestConsumer />
      </AccessibilityProvider>
    );

    const liveRegion = screen.getByRole("status");
    expect(liveRegion).toBeInTheDocument();
    expect(liveRegion).toHaveAttribute("aria-live", "polite");

    const triggerBtn = screen.getByRole("button", { name: "Trigger Announcement" });
    act(() => {
      triggerBtn.click();
    });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(liveRegion).toHaveTextContent("High pollution alert");

    vi.useRealTimers();
  });
});
