import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttons, navigation } from "@/content/shared";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";
import { PillLink } from "../Pill";
import { MobileMenu } from "./MobileMenu";

/**
 * Slim sticky header. Hides on scroll down and returns on scroll up; under
 * reduced motion it simply stays put.
 */
export function SiteHeader() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - lastY) > 4) {
          setHidden(y > lastY && y > 120);
          lastY = y;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-navy bg-paper transition-transform duration-200 ease-out",
          hidden && !menuOpen && "-translate-y-full",
        )}
        // Keep the header reachable: a keyboard user tabbing into it brings it back.
        onFocusCapture={() => setHidden(false)}
      >
        <div className="container-site flex h-[68px] items-center justify-between gap-4">
          <Link to="/" className="flex min-h-11 shrink-0 items-center gap-3 no-underline">
            <img
              src="/brand/wcpi-mark.svg"
              alt=""
              width={38}
              height={38}
              className="h-[38px] w-[38px]"
            />
            <span className="h-9 w-px bg-navy" aria-hidden="true" />
            <span className="display text-[1.875rem] leading-none text-navy">{site.shortName}</span>
            <span className="label hidden max-w-[24ch] text-[0.6875rem] leading-[1.25] text-navy min-[480px]:block lg:hidden xl:block">
              {site.siteName}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-6">
              {navigation.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="label inline-flex min-h-11 items-center border-b-2 border-transparent text-[0.75rem] text-navy no-underline transition-colors duration-150 hover:border-navy"
                    activeProps={{ className: "!border-orange", "aria-current": "page" }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <PillLink to="/survey" className="hidden lg:inline-flex">
              {buttons.takeSurvey}
            </PillLink>
            <button
              ref={menuButton}
              type="button"
              className="label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-navy lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span>Menu</span>
              <Menu aria-hidden="true" size={24} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          menuButton.current?.focus();
        }}
        onNavigate={() => setMenuOpen(false)}
      />
    </>
  );
}
