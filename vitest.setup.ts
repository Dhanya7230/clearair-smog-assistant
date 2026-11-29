import "@testing-library/jest-dom";

// Mock global scrollTo if not present in jsdom
if (typeof window !== "undefined") {
  window.scrollTo = () => {};
}

