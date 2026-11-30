# ClearAir — GenAI Winter Smog & Urban Air Pollution Assistant

A production-ready, GenAI-powered web application that helps families and communities navigate severe winter smog and urban air pollution with tailored low-emission routines, indoor air quality (IAQ) hacks, sustainable alternatives, and quantified health/emission impact explanations.

## Features

- **Location-Aware AQI Dashboard:** Real-time AQI, PM2.5, PM10, NO₂, and O₃ tracking with plain-language health risk guidance.
- **Household & Lifestyle Profiler:** Personalizes guidance by household size, vulnerable members, commute, cooking setup, and budget.
- **GenAI Action Engine:** Structured, schema-validated recommendations with a deterministic rule-based fallback.
- **Direct Impact Explainer & Simulator:** Quantifies PM2.5 exposure reduction and CO₂e/emission savings per habit.
- **Community Action Card:** Shareable neighborhood smog alert and emergency safety summary.

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript (Strict Mode), Tailwind CSS
- **Validation & AI:** Zod, Gemini API (server-side only)
- **Testing & Accessibility:** Vitest, React Testing Library, Playwright, `@axe-core/playwright` (WCAG 2.1 AA)

## Quick Start

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
