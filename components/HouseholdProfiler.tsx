"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  MapPin,
  Car,
  Flame,
  Wallet,
  Sparkles,
  Search,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  UserProfile,
  VulnerableMember,
  CommuteMode,
  CookingFuel,
  VentilationSetup,
  BudgetTier,
  CityGeocodeResult,
} from "@/lib/ai/schemas";
import { CURATED_CITIES } from "@/lib/api/geocoding";

interface HouseholdProfilerProps {
  initialProfile: UserProfile;
  onProfileSubmit: (profile: UserProfile) => void;
  isLoadingRecommendations: boolean;
}

export function HouseholdProfiler({
  initialProfile,
  onProfileSubmit,
  isLoadingRecommendations,
}: HouseholdProfilerProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [citySearchQuery, setCitySearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CityGeocodeResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [savedNotification, setSavedNotification] = useState(false);

  // Sync with initial profile if updated externally
  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  // Search cities handler
  const handleCitySearch = async (query: string) => {
    setCitySearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = (await res.json()) as CityGeocodeResult[];
        setSearchResults(data);
      }
    } catch (e) {
      console.warn("City search failed:", e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCity = (city: CityGeocodeResult) => {
    const updated = {
      ...profile,
      cityName: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
    };
    setProfile(updated);
    setCitySearchQuery("");
    setSearchResults([]);
  };

  const toggleVulnerableMember = (member: VulnerableMember) => {
    const current = profile.vulnerableMembers;
    const exists = current.includes(member);
    const updated = exists
      ? current.filter((m) => m !== member)
      : [...current.filter((m) => m !== "none"), member];

    setProfile({
      ...profile,
      vulnerableMembers: updated.length === 0 ? ["none"] : updated,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("clearair_profile", JSON.stringify(profile));
      } catch {
        // Safe storage fallback
      }
    }
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
    onProfileSubmit(profile);
  };

  return (
    <section
      aria-labelledby="profiler-title"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2
            id="profiler-title"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2"
          >
            <Users className="w-5 h-5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            <span>Household & Lifestyle Profiler</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Personalizes recommendations to your home structure, vulnerable family members, and
            commute. Zero unnecessary PII stored.
          </p>
        </div>

        {savedNotification && (
          <div
            role="status"
            className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Profile Saved</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-6">
        {/* 1. Location Selection & Presets */}
        <div>
          <label
            htmlFor="city-search"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Location & Urban Microclimate
          </label>
          <div className="relative">
            <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
              <MapPin className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" aria-hidden="true" />
              <input
                id="city-search"
                type="text"
                placeholder={`Current: ${profile.cityName}. Type to search another city...`}
                value={citySearchQuery}
                onChange={(e) => handleCitySearch(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none"
              />
              {isSearching && (
                <span className="text-xs text-slate-400 animate-pulse">Searching...</span>
              )}
            </div>

            {/* Search Dropdown */}
            {searchResults.length > 0 && (
              <ul
                role="listbox"
                aria-label="City search results"
                className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg max-h-48 overflow-y-auto"
              >
                {searchResults.map((city) => (
                  <li key={`${city.name}-${city.latitude}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between"
                    >
                      <span className="font-semibold">{city.name}</span>
                      <span className="text-slate-400">
                        {city.admin1 ? `${city.admin1}, ` : ""}
                        {city.country ?? ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">
              Quick Select:
            </span>
            {CURATED_CITIES.slice(0, 5).map((city) => (
              <button
                key={city.name}
                type="button"
                onClick={() => handleSelectCity(city)}
                className={`px-2.5 py-1 text-xs rounded-lg transition-colors font-medium ${
                  profile.cityName === city.name
                    ? "bg-blue-600 text-white dark:bg-cyan-500 dark:text-slate-950 font-bold"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Household Size & Vulnerable Members */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Household Size */}
          <div className="md:col-span-4">
            <label
              htmlFor="household-size"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Household Members
            </label>
            <div className="flex items-center space-x-3">
              <input
                id="household-size"
                type="number"
                min={1}
                max={20}
                value={profile.householdSize}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    householdSize: Math.max(1, parseInt(e.target.value) || 1),
                  })
                }
                className="w-24 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white font-semibold text-center"
              />
              <span className="text-xs text-slate-500">occupants in home</span>
            </div>
          </div>

          {/* Vulnerable Members (Multi-select) */}
          <div className="md:col-span-8">
            <span
              id="vulnerable-members-label"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Vulnerable Family Members
            </span>
            <div
              role="group"
              aria-labelledby="vulnerable-members-label"
              className="flex flex-wrap gap-2"
            >
              {[
                { id: "children" as const, label: "👶 Children (<12)" },
                { id: "elderly" as const, label: "👵 Elderly (65+)" },
                { id: "asthma_respiratory" as const, label: "🫁 Asthma / Respiratory" },
                { id: "cardiovascular" as const, label: "❤️ Heart Conditions" },
                { id: "pregnant" as const, label: "🤰 Pregnancy" },
              ].map((item) => {
                const isSelected = profile.vulnerableMembers.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => toggleVulnerableMember(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300 border-blue-400 dark:border-cyan-600 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Commute, Cooking & Ventilation, and Budget Tier */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Commute Mode */}
          <div>
            <label
              htmlFor="commute-mode"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1"
            >
              <Car className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Commute Mode</span>
            </label>
            <select
              id="commute-mode"
              value={profile.commuteMode}
              onChange={(e) =>
                setProfile({ ...profile, commuteMode: e.target.value as CommuteMode })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="drive_alone_petrol">Solo Drive (Petrol/Gasoline)</option>
              <option value="drive_alone_diesel">Solo Drive (Diesel Engine)</option>
              <option value="drive_alone_ev">Electric Vehicle (EV)</option>
              <option value="carpool">Carpool / Rideshare</option>
              <option value="public_transit">Public Transit (Metro / Bus)</option>
              <option value="active_walking_cycling">Active Walking / Cycling</option>
              <option value="work_from_home">Work From Home (WFH)</option>
            </select>
          </div>

          {/* Cooking Fuel */}
          <div>
            <label
              htmlFor="cooking-fuel"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1"
            >
              <Flame className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Cooking Fuel & Stove</span>
            </label>
            <select
              id="cooking-fuel"
              value={profile.cookingFuel}
              onChange={(e) =>
                setProfile({ ...profile, cookingFuel: e.target.value as CookingFuel })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="natural_gas">Piped Natural Gas Stove</option>
              <option value="lpg">LPG Cylinder Stove</option>
              <option value="electric_induction">Electric Induction / Ceramic</option>
              <option value="biomass_wood_coal">Biomass / Firewood / Coal</option>
              <option value="kerosene">Kerosene Stove</option>
            </select>
          </div>

          {/* Budget Tier */}
          <div>
            <label
              htmlFor="budget-tier"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1"
            >
              <Wallet className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Purification Budget</span>
            </label>
            <select
              id="budget-tier"
              value={profile.budgetTier}
              onChange={(e) => setProfile({ ...profile, budgetTier: e.target.value as BudgetTier })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="diy_ultra_low_cost">Low-Cost DIY (Corsi-Rosenthal Box &lt;$45)</option>
              <option value="moderate">Moderate ($50 - $150 HEPA Purifiers)</option>
              <option value="commercial_premium">Premium ($200+ Smart HEPA / ERV)</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isLoadingRecommendations}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 transition-all shadow-md shadow-blue-500/20"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>
              {isLoadingRecommendations
                ? "Generating Personalized Guidance..."
                : "Update Profile & Generate Recommendations"}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
