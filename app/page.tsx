"use client";

import React, { useState, useEffect } from "react";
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
import { UserProfile } from "@/lib/ai/schemas";
import { useClearAirProfile } from "@/hooks/useClearAirProfile";
import { useAqiData } from "@/hooks/useAqiData";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useAdoptedHabits } from "@/hooks/useAdoptedHabits";

/**
 * Main application dashboard view orchestrating profile, AQI metrics,
 * AI recommendations, and interactive impact simulator.
 */
function ClearAirApp() {
  const { announce } = useAccessibilityAnnouncer();
  const { profile, updateProfile, isInitialized } = useClearAirProfile();
  const { aqiData, isLoadingAqi, loadAqi } = useAqiData(announce);
  const { recommendations, isLoadingRecommendations, loadRecommendations } =
    useRecommendations(announce);
  const { adoptedHabitIds, toggleHabit } = useAdoptedHabits(announce);

  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  // Initial load after profile initialization from localStorage
  useEffect(() => {
    if (!isInitialized) return;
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
  }, [isInitialized, profile, loadAqi, loadRecommendations]);

  const handleProfileSubmit = async (updatedProfile: UserProfile) => {
    updateProfile(updatedProfile);
    const aqi = await loadAqi(
      updatedProfile.latitude,
      updatedProfile.longitude,
      updatedProfile.cityName
    );
    if (aqi) {
      await loadRecommendations(updatedProfile, aqi);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar
        aqiData={aqiData}
        onOpenCard={() => setIsCardModalOpen(true)}
        onOpenInfo={() => setIsAboutModalOpen(true)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 focus:outline-none"
      >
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
          onToggleHabit={toggleHabit}
        />

        {/* Section 4: Interactive "What-If" Impact Simulator */}
        <ImpactCalculator
          adoptedHabitIds={adoptedHabitIds}
          onToggleHabit={toggleHabit}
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

/**
 * Root page component wrapped with Accessibility announcer provider.
 */
export default function Page() {
  return (
    <AccessibilityProvider>
      <ClearAirApp />
    </AccessibilityProvider>
  );
}
