import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHeader } from "@/components/layout/PageHeader";
import { PillLink } from "@/components/Pill";
import { notFound } from "@/content/shared";
import { hasValue, site } from "@/data/site";

function NotFoundComponent() {
  return (
    <main id="main" tabIndex={-1}>
      {/* React hoists this into <head>; search engines apply the strictest robots tag. */}
      <meta name="robots" content="noindex" />
      <PageHeader title={notFound.title} />
      <div className="section">
        <div className="container-site">
          <p className="label text-orange-deep tabular">Error 404</p>
          <p className="measure mt-4 text-lg">{notFound.body}</p>
          <div className="mt-8">
            <PillLink to="/">{notFound.action}</PillLink>
          </div>
        </div>
      </div>
    </main>
  );
}

// The router types `error` as unknown: anything can be thrown.
function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="pill pill-primary"
          >
            Try again
          </button>
          <a href="/" className="pill pill-secondary">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Fallback for pages without their own title, such as the 404.
      { title: `${site.siteName} — independent youth research` },
      { name: "theme-color", content: "#1B3A5C" },
      // Let search engines show full snippets and large image previews. Pages
      // that must stay out of search (/admin) override this with noindex.
      {
        name: "robots",
        content: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
      },
      ...(hasValue(site.verification.google)
        ? [{ name: "google-site-verification", content: site.verification.google }]
        : []),
      ...(hasValue(site.verification.bing)
        ? [{ name: "msvalidate.01", content: site.verification.bing }]
        : []),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;600&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Cross-fade only after the first client-side page change, so the server
  // paint never fades or blinks at hydration.
  const firstPath = useRef(pathname);
  const navigated = useRef(false);
  if (pathname !== firstPath.current) navigated.current = true;

  return (
    <QueryClientProvider client={queryClient}>
      <a
        href="#main"
        className="label sr-only z-[60] bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div key={pathname} className={navigated.current ? "page-enter" : undefined}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </div>
      <SiteFooter />
    </QueryClientProvider>
  );
}
