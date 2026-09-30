import { createFileRoute } from "@tanstack/react-router";
import { findings } from "@/content/findings";
import { site } from "@/data/site";
import { DimensionList } from "@/components/DimensionList";
import { WardList } from "@/components/WardList";

export const Route = createFileRoute("/findings")({
  head: () => ({ meta: [{ title: `${findings.title} — ${site.siteName}` }] }),
  component: FindingsPage,
});

function FindingsPage() {
  return (
    <main id="main">
      <h1>{findings.title}</h1>
      <p>{findings.status}</p>

      <section>
        <p>{findings.wards.label}</p>
        <h2>{findings.wards.heading}</h2>
        <WardList />
        <p>{findings.wards.legend}</p>
      </section>

      <section>
        <p>{findings.dimensions.label}</p>
        <h2>{findings.dimensions.heading}</h2>
        <DimensionList comingSoon={findings.dimensions.comingSoon} />
      </section>
    </main>
  );
}
