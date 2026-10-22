import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Scroll restoration, except on the pass that runs when the page hydrates: that
    // pass sends a reader who scrolled while the scripts loaded back to the top.
    // The server still adds TanStack's inline script, which restores a reload or a
    // back/forward visit before the first paint.
    scrollRestoration: (() => {
      let firstRender = true;
      return () => {
        if (typeof window === "undefined") return true;
        if (firstRender) {
          firstRender = false;
          return false;
        }
        return true;
      };
    })(),
    defaultPreloadStaleTime: 0,
  });

  return router;
};
