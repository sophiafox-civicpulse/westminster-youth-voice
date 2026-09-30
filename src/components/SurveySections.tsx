import { surveySections } from "@/content/shared";

/** The four survey sections as a modular row of numbered tiles. */
export function SurveySections() {
  return (
    <ol role="list" className="grid border-t border-l border-navy sm:grid-cols-2 lg:grid-cols-4">
      {surveySections.map((s, i) => (
        <li
          key={s.name}
          data-reveal
          style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
          className="flex flex-col gap-3 border-r border-b border-navy bg-white p-6"
        >
          <span className="display tabular text-5xl text-navy" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="font-sans text-lg font-semibold leading-snug text-navy">{s.name}</h3>
          <p className="text-base text-ink">{s.summary}</p>
        </li>
      ))}
    </ol>
  );
}
