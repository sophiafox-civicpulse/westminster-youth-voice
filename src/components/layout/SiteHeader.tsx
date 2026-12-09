import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { buttons, isNavGroup, navigation, type NavGroup } from "@/content/shared";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";
import { PillLink } from "../Pill";
import { MobileMenu } from "./MobileMenu";

/**
 * A menu group ("Programme") as a disclosure: a button that shows its links
 * below it. Opens on click, Enter or Space; closes on Escape (focus returns to the button), on a click outside, when
 * focus leaves it, and after navigating.
 */
function NavDropdown({ group }: { group: NavGroup }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const active = group.children.some((c) => pathname === c.to);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapper}
      onBlur={(e) => {
        if (!wrapper.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "nav-link label inline-flex min-h-11 items-center gap-1 text-[0.75rem] text-navy",
          active && "nav-group-active",
        )}
      >
        {group.label}
        <ChevronDown
          aria-hidden="true"
          size={14}
          strokeWidth={2}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute top-full left-1/2 z-50 min-w-[15rem] -translate-x-1/2 border border-navy bg-paper py-2"
      >
        {group.children.map((child) => (
          <li key={child.to}>
            <Link
              to={child.to}
              className="label flex min-h-11 items-center px-5 text-[0.75rem] text-navy no-underline hover:bg-navy hover:text-paper focus-visible:bg-navy focus-visible:text-paper"
              activeProps={{ "aria-current": "page", className: "underline underline-offset-4" }}
            >
              {child.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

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
          "sticky top-0 z-40 border-b border-navy bg-paper transition-transform duration-300 ease-[var(--ease-out-soft)]",
          hidden && !menuOpen && "-translate-y-full",
        )}
        // Keep the header reachable: a keyboard user tabbing into it brings it back.
        onFocusCapture={() => setHidden(false)}
      >
        <div className="container-site flex h-[68px] items-center justify-between gap-4">
          <Link to="/" className="flex min-h-11 shrink-0 items-center gap-3 no-underline">
            <img
              src="/brand/civic-pulse-mark.svg"
              alt=""
              width={38}
              height={38}
              className="h-[38px] w-[38px]"
            />
            <span className="h-9 w-px bg-navy" aria-hidden="true" />
            <span className="display text-[1.875rem] leading-none text-navy">{site.shortName}</span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-6">
              {navigation.map((item) => (
                <li key={item.label} className="relative">
                  {isNavGroup(item) ? (
                    <NavDropdown group={item} />
                  ) : (
                    <Link
                      to={item.to}
                      className="nav-link label inline-flex min-h-11 items-center text-[0.75rem] text-navy no-underline"
                      activeProps={{ "aria-current": "page" }}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <PillLink to="/get-involved" className="hidden lg:inline-flex">
              {buttons.getInvolved}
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
              <span className="hamburger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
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
