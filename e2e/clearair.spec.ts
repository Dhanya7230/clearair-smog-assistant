import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("ClearAir Winter Smog & Urban Air Pollution Assistant", () => {
  test("complete user journey: AQI dashboard, profile, AI recommendations, what-if simulator & action card", async ({
    page,
  }) => {
    test.setTimeout(60000);

    // 1. Navigate to home
    await page.goto("/");

    // Verify main landmarks and title
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Live Air Quality Dashboard/i })).toBeVisible({
      timeout: 15000,
    });

    // 2. Automated WCAG Accessibility Check (axe-core)
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    // Assert zero critical or serious violations
    const severeViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(severeViolations).toEqual([]);

    // 3. Verify AQI Dashboard elements
    await expect(page.getByText("US Air Quality Index (AQI)")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("PM2.5", { exact: true })).toBeVisible();
    await expect(page.getByText("PM10", { exact: true })).toBeVisible();
    await expect(page.getByText("NO₂", { exact: true })).toBeVisible();

    // 4. Test Vulnerable Groups Guidance Tabs
    const childrenTab = page.getByRole("tab", { name: /Children/i });
    await childrenTab.click();
    await expect(page.getByText(/per pound of body weight/i)).toBeVisible();

    const asthmaTab = page.getByRole("tab", { name: /Asthma & Respiratory/i });
    await asthmaTab.click();
    await expect(page.getByText(/inhaler/i).first()).toBeVisible();

    // 5. Test Household Profiler Form Interaction
    await expect(
      page.getByRole("heading", { name: /Household & Lifestyle Profiler/i })
    ).toBeVisible();

    // Update household members
    const membersInput = page.getByRole("spinbutton", { name: "Household Members" });
    await membersInput.fill("4");

    // Toggle vulnerable member (Children)
    const childrenCheckbox = page.getByRole("checkbox", { name: /Children/i });
    await childrenCheckbox.click();

    // Submit profile update
    const submitBtn = page.getByRole("button", {
      name: /Update Profile & Generate Recommendations/i,
    });
    await submitBtn.click();
    await expect(page.getByText("Profile Saved")).toBeVisible();

    // 6. Test Recommendations Engine View
    await expect(page.getByRole("heading", { name: /Personalized Action Engine/i })).toBeVisible();

    // Check category tabs
    const iaqTab = page.getByRole("tab", { name: /Indoor Air Quality/i });
    await iaqTab.click();
    await expect(page.getByRole("heading", { name: /Corsi-Rosenthal|HEPA/i })).toBeVisible();

    // Verify Direct Impact Breakdown is visible
    await expect(page.getByText("Direct Impact Breakdown & Mechanism").first()).toBeVisible();
    await expect(page.getByText(/Personal Health Impact/i).first()).toBeVisible();
    await expect(page.getByText(/Community Emission Impact/i).first()).toBeVisible();
    await expect(page.getByText(/Why It Works/i).first()).toBeVisible();

    // 7. Test "What-If" Impact Calculator & Habit Toggling
    await expect(page.getByRole("heading", { name: /What-If/i })).toBeVisible();
    await expect(page.getByText("PM2.5 Inhalation Avoided", { exact: true })).toBeVisible();

    // Switch timeframe to monthly
    const monthlyRadio = page.getByRole("radio", { name: /monthly/i });
    await monthlyRadio.click();
    await expect(monthlyRadio).toHaveAttribute("aria-checked", "true");

    // 8. Test Neighborhood Action Card Modal
    const actionCardBtn = page.getByRole("button", { name: /Action Card/i }).first();
    await actionCardBtn.click();

    const modalDialog = page.getByRole("dialog");
    await expect(modalDialog).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /ClearAir Neighborhood Action Card/i })
    ).toBeVisible();
    await expect(page.getByText(/Top 3 High-Impact Community Actions/i)).toBeVisible();
    await expect(page.getByText(/Emergency Household Air Safety Checklist/i)).toBeVisible();

    // Close modal via keyboard Escape (WCAG 2.1 keyboard dismissable dialog)
    await page.keyboard.press("Escape");
    await expect(modalDialog).not.toBeVisible();
  });
});
