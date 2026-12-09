import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { buttons, navigation } from "@/content/shared";
import { cn } from "@/lib/utils";
import { PillLink } from "../Pill";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The orange menu below 1024px. On phones it fills the screen; from 640px it
 * is a side sheet over a dimmed page. The panel slides in from the right and
 * the links follow one by one (motion lives in styles.css, "Menu").
 *
 * Escape or the dimmed area closes it, focus is trapped while open and
 * returns to the menu button on close, and the page behind doesn't scroll.
 */
export function MobileMenu({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "menu-open" : "pointer-events-none")}>
      <div className="menu-scrim absolute inset-0 bg-ink/40" aria-hidden="true" onClick={onClose} />
      <div
        id="mobile-menu"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="menu-panel on-orange absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto bg-orange text-ink sm:max-w-[440px]"
      >
        <div className="relative flex h-[68px] shrink-0 items-center justify-end px-4 md:px-8">
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="menu-close label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-ink"
          >
            <span>Close</span>
            <X aria-hidden="true" size={28} strokeWidth={1.25} />
          </button>
          <span
            className="menu-rule absolute inset-x-0 bottom-0 h-px bg-ink/30"
            aria-hidden="true"
          />
        </div>
        <nav aria-label="Menu" className="flex-1 px-4 py-8 md:px-8">
          <ul className="menu-stagger flex flex-col">
            {navigation.map((item, i) => (
              <li key={item.to} style={order(i)}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className="menu-link display flex min-h-11 items-center justify-between py-3 text-[2.5rem] text-ink no-underline"
                  activeProps={{
                    "aria-current": "page",
                    className: "underline decoration-2 underline-offset-8",
                  }}
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    aria-hidden="true"
                    size={28}
                    strokeWidth={1.25}
                    className="menu-arrow"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-stagger shrink-0 px-4 pb-10 md:px-8">
          <div style={order(navigation.length + 1)}>
            <PillLink to="/survey" onClick={onNavigate} className="w-full">
              {buttons.getInvolved}
            </PillLink>
          </div>
        </div>
      </div>
    </div>
  );
}
