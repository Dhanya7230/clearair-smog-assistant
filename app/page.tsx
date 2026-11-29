"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { AqiDashboard } from "@/components/AqiDashboard";
import { HouseholdProfiler } from "@/components/HouseholdProfiler";
import { RecommendationsView } from "@/components/RecommendationsView";
import { ImpactCalculator } from "@/components/ImpactCalculator";
import { NeighborhoodActionCardModal } from "@/components/NeighborhoodActionCardModal";
import { AboutModal } from "@/components/AboutModal";
import {
  AccessibilityProvider,
  useAccessibilityAnnouncer,
} from "@/components/AccessibilityAnnouncer";
import {
  UserProfile,
  AqiData,
  RecommendationsResponse,
} from "@/lib/ai/schemas";

const DEFAULT_PROFILE: UserProfile = {
  cityName: "New Delhi",
  latitude: 28.6139,
  longitude: 77.209,
  householdSize: 3,
  vulnerableMembers: ["children", "asthma_respiratory"],
  commuteMode: "drive_alone_petrol",
  cookingFuel: "natural_gas",
  ventilationSetup: "window_only",
  budgetTier: "diy_ultra_low_cost",
  homeType: "apartment_high_rise",
  heatingType: "gas_furnace",
};

function ClearAirApp() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [aqiData, setAqiData] = useState<AqiData | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [isLoadingAqi, setIsLoadingAqi] = useState<boolean>(true);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState<boolean>(false);
  const [adoptedHabitIds, setAdoptedHabitIds] = useState<string[]>([
    "shift-outdoor-exercise",
    "diy-corsi-rosenthal",
    "kitchen-exhaust-lid-cooking",
  ]);

  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  const { announce } = useAccessibilityAnnouncer();

  // Load profile and adopted habits from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedProfile = localStorage.getItem("clearair_profile");
        if (storedProfile) {
          const parsed = JSON.parse(storedProfile);
          setProfile((prev) => ({ ...prev, ...parsed }));
        }

        const storedHabits = localStorage.getItem("clearair_adopted_habits");
        if (storedHabits) {
          setAdoptedHabitIds(JSON.parse(storedHabits));
        }
      } catch {
        // Fallback to defaults
      }
    }
  }, []);

  // Fetch AQI data
  const loadAqi = useCallback(
    async (lat: number, lon: number, cityName: string) => {
      setIsLoadingAqi(true);
      try {
        const res = await fetch(
          `/api/aqi?lat=${lat}&lon=${lon}&name=${encodeURIComponent(cityName)}`
        );
        if (res.ok) {
          const data = (await res.json()) as AqiData;
          setAqiData(data);
          announce(
            `Air quality data updated for ${data.locationName}. Current AQI is ${data.aqi}, ${data.categoryLabel}.`
          );
          return data;
        }
      } catch (err) {
        console.error("Failed to load AQI:", err);
      } finally {
        setIsLoadingAqi(false);
      }
      return null;
    },
    [announce]
  );

  // Fetch Recommendations
  const loadRecommendations = useCallback(
    async (currentProfile: UserProfile, currentAqi: AqiData) => {
      setIsLoadingRecommendations(true);
      try {
        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: currentProfile,
            aqiData: currentAqi,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as RecommendationsResponse;
          setRecommendations(data);
          announce("Personalized smog mitigation recommendations generated successfully.");
        }
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      } finally {
        setIsLoadingRecommendations(false);
      }
    },
    [announce]
  );

  // Initial load
  useEffect(() => {
    let isMounted = true;
    async function init() {
      const data = await loadAqi(profile.latitude, profile.longitude, profile.cityName);
      if (data && isMounted) {
        await loadRecommendations(profile, data);
      }
    }
    init();
    return () => {
      isMounted = false;
    };
  }, [profile, loadAqi, loadRecommendations]);

  // Handle profile update
  const handleProfileSubmit = async (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    const aqi = await loadAqi(
      updatedProfile.latitude,
      updatedProfile.longitude,
      updatedProfile.cityName
    );
    if (aqi) {
      await loadRecommendations(updatedProfile, aqi);
    }
  };

  // Toggle adopted habit
  const handleToggleHabit = (habitId: string) => {
    setAdoptedHabitIds((prev) => {
      const exists = prev.includes(habitId);
      const updated = exists ? prev.filter((id) => id !== habitId) : [...prev, habitId];
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("clearair_adopted_habits", JSON.stringify(updated));
        } catch {
          // Safe storage
        }
      }
      announce(
        exists
          ? "Habit removed from your impact plan."
          : "Habit added to your impact plan. Simulator updated."
      );
      return updated;
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar
        aqiData={aqiData}
        onOpenCard={() => setIsCardModalOpen(true)}
        onOpenInfo={() => setIsAboutModalOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 focus:outline-none">
        {/* Section 1: Live AQI Dashboard */}
        <AqiDashboard aqiData={aqiData} isLoading={isLoadingAqi} />

        {/* Section 2: Household Profiler */}
        <HouseholdProfiler
          initialProfile={profile}
          onProfileSubmit={handleProfileSubmit}
          isLoadingRecommendations={isLoadingRecommendations}
        />

        {/* Section 3: Personalized AI Recommendations */}
        <RecommendationsView
          recommendations={recommendations}
          isLoading={isLoadingRecommendations}
          adoptedHabitIds={adoptedHabitIds}
          onToggleHabit={handleToggleHabit}
        />

        {/* Section 4: Interactive "What-If" Impact Simulator */}
        <ImpactCalculator
          adoptedHabitIds={adoptedHabitIds}
          onToggleHabit={handleToggleHabit}
        />
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} ClearAir. Grounded in EPA, WHO &amp; Berkeley Earth Epidemiological Standards.</p>
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setIsCardModalOpen(true)}
              className="hover:text-blue-600 dark:hover:text-cyan-400 font-medium"
            >
              Action Card
            </button>
            <button
              type="button"
              onClick={() => setIsAboutModalOpen(true)}
              className="hover:text-blue-600 dark:hover:text-cyan-400 font-medium"
            >
              Scientific Basis
            </button>
          </div>
        </div>
      </footer>

      {/* Neighborhood Action Card Modal */}
      <NeighborhoodActionCardModal
        aqiData={aqiData}
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
      />

      {/* About & Standards Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
}

export default function Page() {
  return (
    <AccessibilityProvider>
      <ClearAirApp />
    </AccessibilityProvider>
  );
}
