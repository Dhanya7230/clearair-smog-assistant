import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aqi: {
          good: "#0d9488", // Teal 600 - accessible contrast against dark/light
          moderate: "#ca8a04", // Yellow 600
          unhealthySensitive: "#ea580c", // Orange 600
          unhealthy: "#dc2626", // Red 600
          veryUnhealthy: "#9333ea", // Purple 600
          hazardous: "#7f1d1d", // Dark Maroon 900
        },
      },
    },
  },
  plugins: [],
};

export default config;

