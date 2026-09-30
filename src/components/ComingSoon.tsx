import { comingSoonLabel } from "@/content/shared";

/** The one designed empty state used everywhere something isn't supplied yet. */
export function ComingSoon({ children }: { children: string }) {
  return (
    <div className="coming-soon">
      <p className="coming-soon__label">{comingSoonLabel}</p>
      <p>{children}</p>
    </div>
  );
}
