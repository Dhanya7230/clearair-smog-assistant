import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useClearAirProfile } from "./useClearAirProfile";
import { useAdoptedHabits } from "./useAdoptedHabits";
import { useAqiData } from "./useAqiData";
import { useRecommendations } from "./useRecommendations";
import { UserProfile, AqiData } from "@/lib/ai/schemas";

describe("Custom Hooks (hooks/)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("useClearAirProfile initializes with defaults and persists updates", () => {
    const { result } = renderHook(() => useClearAirProfile());

    expect(result.current.profile.cityName).toBe("New Delhi");

    const updatedProfile: UserProfile = {
      ...result.current.profile,
      cityName: "Mumbai",
      householdSize: 5,
    };

    act(() => {
      result.current.updateProfile(updatedProfile);
    });

    expect(result.current.profile.cityName).toBe("Mumbai");
    expect(result.current.profile.householdSize).toBe(5);
    expect(localStorage.getItem("clearair_profile")).toContain("Mumbai");
  });

  it("useAdoptedHabits manages habit toggling and localStorage", () => {
    const announce = vi.fn();
    const { result } = renderHook(() => useAdoptedHabits(announce));

    expect(result.current.adoptedHabitIds.length).toBeGreaterThan(0);

    // Toggle off an existing habit
    const existingId = result.current.adoptedHabitIds[0]!;
    act(() => {
      result.current.toggleHabit(existingId);
    });
    expect(result.current.adoptedHabitIds.includes(existingId)).toBe(false);
    expect(announce).toHaveBeenCalledWith(expect.stringContaining("Habit removed"));

    // Toggle back on
    act(() => {
      result.current.toggleHabit(existingId);
    });
    expect(result.current.adoptedHabitIds.includes(existingId)).toBe(true);
    expect(announce).toHaveBeenCalledWith(expect.stringContaining("Habit added"));
  });

  it("useAqiData handles loading state and announcements", async () => {
    const mockData: AqiData = {
      locationName: "New Delhi",
      latitude: 28.6139,
      longitude: 77.209,
      aqi: 180,
      category: "unhealthy",
      categoryLabel: "Unhealthy",
      pm25: 95,
      pm10: 160,
      no2: 40,
      o3: 25,
      dominantPollutant: "PM2.5",
      timestamp: new Date().toISOString(),
      hourly: [],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockData),
    });

    const announce = vi.fn();
    const { result } = renderHook(() => useAqiData(announce));

    let fetchedData: AqiData | null = null;
    await act(async () => {
      fetchedData = await result.current.loadAqi(28.6139, 77.209, "New Delhi");
    });

    expect(fetchedData).toEqual(mockData);
    expect(result.current.aqiData).toEqual(mockData);
    expect(result.current.isLoadingAqi).toBe(false);
    expect(announce).toHaveBeenCalledWith(expect.stringContaining("Air quality data updated"));
  });

  it("useRecommendations calls API and manages state", async () => {
    const mockRecs = {
      generatedAt: new Date().toISOString(),
      source: "deterministic_fallback",
      currentRiskLevel: "Unhealthy",
      communityActionAlert: "Alert",
      topPriorityAction: "Action",
      profileSummary: "Summary",
      lowEmissionRoutines: [],
      iaqHacks: [],
      sustainableAlternatives: [],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockRecs),
    });

    const announce = vi.fn();
    const { result } = renderHook(() => useRecommendations(announce));

    await act(async () => {
      await result.current.loadRecommendations(
        {
          cityName: "New Delhi",
          latitude: 28.6139,
          longitude: 77.209,
          householdSize: 3,
          vulnerableMembers: [],
          commuteMode: "drive_alone_petrol",
          cookingFuel: "natural_gas",
          ventilationSetup: "window_only",
          budgetTier: "diy_ultra_low_cost",
          homeType: "apartment_high_rise",
          heatingType: "gas_furnace",
        },
        {
          locationName: "New Delhi",
          latitude: 28.6139,
          longitude: 77.209,
          aqi: 150,
          category: "unhealthy_sensitive",
          categoryLabel: "Unhealthy for Sensitive Groups",
          pm25: 65,
          pm10: 100,
          no2: 30,
          o3: 20,
          dominantPollutant: "PM2.5",
          timestamp: new Date().toISOString(),
          hourly: [],
        }
      );
    });

    expect(result.current.recommendations).toEqual(mockRecs);
    expect(result.current.isLoadingRecommendations).toBe(false);
    expect(announce).toHaveBeenCalled();
  });
});
