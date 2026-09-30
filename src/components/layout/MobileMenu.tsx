import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { buttons, navigation } from "@/content/shared";
import { cn } from "@/lib/utils";
import { PillLink } from "../Pill";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen orange menu below 1024px, sliding in from the right. Escape
 * closes it, focus is trapped while open and returns to the menu button on
 * close, and the page behind it doesn't scroll.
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
    <div
      id="mobile-menu"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className={cn(
        "on-orange fixed inset-0 z-50 flex flex-col overflow-y-auto bg-orange text-ink lg:hidden",
        "duration-[250ms] ease-out",
        // Visibility flips at once on open (so focus can move in), and only
        // after the slide on close.
        open
          ? "visible translate-x-0 transition-transform"
          : "invisible translate-x-full transition-[transform,visibility]",
      )}
    >
      <div className="container-site flex h-[68px] shrink-0 items-center justify-end border-b border-ink/30">
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-ink"
        >
          <span>Close</span>
          <X aria-hidden="true" size={28} strokeWidth={1.25} />
        </button>
      </div>
      <nav aria-label="Menu" className="container-site flex-1 py-8">
        <ul className="flex flex-col">
          {navigation.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                className="display flex min-h-11 items-center justify-between py-3 text-[2.5rem] text-ink no-underline"
                activeProps={{
                  "aria-current": "page",
                  className: "underline decoration-2 underline-offset-8",
                }}
              >
                <span>{item.label}</span>
                <ArrowRight aria-hidden="true" size={28} strokeWidth={1.25} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="container-site shrink-0 pb-10">
        <PillLink to="/survey" onClick={onNavigate} className="w-full">
          {buttons.takeSurvey}
        </PillLink>
      </div>
    </div>
  );
}
