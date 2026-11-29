import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearAir — GenAI Winter Smog & Urban Air Pollution Assistant",
  description:
    "Production-ready GenAI assistant delivering personalized, low-emission daily routines, indoor air quality hacks, and sustainable swaps with direct health and emission impact modeling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
        {/* WCAG 2.1 AA Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md shadow-lg outline-none ring-2 ring-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

