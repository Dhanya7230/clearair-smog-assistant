"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface AnnouncerContextType {
  announce: (message: string) => void;
}

const AnnouncerContext = createContext<AnnouncerContextType>({
  announce: () => {},
});

export const useAccessibilityAnnouncer = () => useContext(AnnouncerContext);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [announcement, setAnnouncement] = useState<string>("");

  const announce = useCallback((message: string) => {
    // Clear and set to trigger screen reader polite announcements
    setAnnouncement("");
    setTimeout(() => {
      setAnnouncement(message);
    }, 50);
  }, []);

  return (
    <AnnouncerContext.Provider value={{ announce }}>
      {children}
      {/* Live Region for Screen Readers */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        role="status"
      >
        {announcement}
      </div>
    </AnnouncerContext.Provider>
  );
}

