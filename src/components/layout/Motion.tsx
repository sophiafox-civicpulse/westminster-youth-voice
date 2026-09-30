import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

// Motion is opt-in. html.motion-ready is added here, after hydration, and
// never under prefers-reduced-motion. Until then (and with JavaScript off)
// every element is fully visible, so crawlers see all the content.

let hydrated = false;

/** True once the app has hydrated; false during the server render and hydration pass. */
export function hasHydrated() {
  return hydrated;
}

export function useMotion() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    hydrated = true;
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"),
    );
    // Anything already on screen stays visible: nothing blinks out at hydration.
    const viewport = window.innerHeight;
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewport && rect.bottom > 0) el.classList.add("is-visible");
    }
    document.documentElement.classList.add("motion-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of elements) {
      if (!el.classList.contains("is-visible")) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [pathname]);
}
