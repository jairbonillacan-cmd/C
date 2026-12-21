import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";

// Minimal browser API stubs absent in jsdom
if (typeof window !== "undefined") {
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }

  Object.defineProperty(window, "scrollTo", {
    writable: true,
    value: () => {},
  });

  if (typeof HTMLCanvasElement !== "undefined") {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      writable: true,
      value: () => null,
    });
  }

  if (typeof Element !== "undefined" && !Element.prototype.animate) {
    Object.defineProperty(Element.prototype, "animate", {
      writable: true,
      value: () => ({
        finished: Promise.resolve(),
        cancel: () => {},
        finish: () => {},
        onfinish: null,
      }),
    });
  }
}
