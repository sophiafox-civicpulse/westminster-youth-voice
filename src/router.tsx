import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Scroll restoration, except on the pass that runs when a first visit hydrates:
    // with nothing saved and no #target, that pass sends a reader who scrolled while
    // the scripts loaded back to the top. A reload, a back/forward visit or a #link
    // keeps the pass: TanStack's inline script restores before the footer is on the
    // page, and this pass finishes the job.
    scrollRestoration: (() => {
      let firstRender = true;
      return () => {
        if (typeof window === "undefined") return true;
        if (firstRender) {
          firstRender = false;
          const nav = performance.getEntriesByType?.("navigation")[0];
          const type = (nav as PerformanceNavigationTiming | undefined)?.type;
          const returning = type === "reload" || type === "back_forward";
          return returning || window.location.hash.length > 1;
        }
        return true;
      };
    })(),
    defaultPreloadStaleTime: 0,
  });

  return router;
};
