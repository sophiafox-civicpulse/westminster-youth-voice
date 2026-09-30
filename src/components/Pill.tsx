import { Link } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

// One button family: pills. Primary is an ink pill with paper text and a thin
// ↗ arrow; secondary is a navy outline (paper outline on navy fields);
// disabled is a dashed outline that stays readable and is never a link.

export type PillVariant = "primary" | "secondary" | "inverse";
type Arrow = "up-right" | "right" | "none";

const variantClass: Record<PillVariant, string> = {
  primary: "pill-primary",
  secondary: "pill-secondary",
  inverse: "pill-secondary-inverse",
};

function PillArrow({ arrow }: { arrow: Arrow }) {
  if (arrow === "none") return null;
  const Icon = arrow === "right" ? ArrowRight : ArrowUpRight;
  return (
    <Icon
      aria-hidden="true"
      className={cn("pill-arrow", arrow === "right" && "pill-arrow-right")}
      size={16}
      strokeWidth={1.5}
    />
  );
}

type Common = { variant?: PillVariant; arrow?: Arrow; className?: string; children: ReactNode };

export function PillLink({
  to,
  variant = "primary",
  arrow = "up-right",
  className,
  children,
  ...rest
}: Common & { to: string } & Omit<ComponentProps<typeof Link>, "to" | "children">) {
  return (
    <Link to={to} className={cn("pill", variantClass[variant], className)} {...rest}>
      <span>{children}</span>
      <PillArrow arrow={arrow} />
    </Link>
  );
}

export function PillAnchor({
  href,
  variant = "primary",
  arrow = "up-right",
  external = false,
  className,
  children,
}: Common & { href: string; external?: boolean }) {
  return (
    <a
      href={href}
      className={cn("pill", variantClass[variant], className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span>{children}</span>
      {external && <span className="sr-only"> (opens in a new tab)</span>}
      <PillArrow arrow={arrow} />
    </a>
  );
}

export function PillButton({
  variant = "primary",
  arrow = "none",
  className,
  children,
  ...rest
}: Common & Omit<ComponentProps<"button">, "children">) {
  return (
    <button className={cn("pill", variantClass[variant], className)} {...rest}>
      <span>{children}</span>
      <PillArrow arrow={arrow} />
    </button>
  );
}

/** The "Coming soon" state of any action. A real disabled button, never a link. */
export function PillDisabled({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className={cn("pill pill-disabled", className)}
    >
      {children}
    </button>
  );
}
