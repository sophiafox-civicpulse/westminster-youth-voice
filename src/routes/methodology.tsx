import { createFileRoute } from "@tanstack/react-router";
import { methodology } from "@/content/methodology";
import { site } from "@/data/site";
import { ComingSoon } from "@/components/ComingSoon";

export const Route = createFileRoute("/methodology")({
  head: () => ({ meta: [{ title: `${methodology.title} — ${site.siteName}` }] }),
  component: MethodologyPage,
});

function MethodologyPage() {
  const m = methodology;
  return (
    <main id="main">
      <h1>{m.title}</h1>

      <section>
        <h2>{m.build.label}</h2>
        <ComingSoon>{m.build.comingSoon}</ComingSoon>
      </section>

      <section>
        <h2>{m.survey.label}</h2>
        <ol>
          {m.survey.sections.map((s) => (
            <li key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.summary}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{m.ethics.label}</h2>
        <ul>
          {m.ethics.stated.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {m.ethics.pending.map((p) => (
          <div key={p.label}>
            <h3>{p.label}</h3>
            <ComingSoon>{p.comingSoon}</ComingSoon>
          </div>
        ))}
      </section>

      <section>
        <h2>{m.limitations.label}</h2>
        <ComingSoon>{m.limitations.comingSoon}</ComingSoon>
      </section>

      <section>
        <h2>{m.scope.label}</h2>
        {m.scope.paragraphs.length > 0 ? (
          m.scope.paragraphs.map((p) => <p key={p}>{p}</p>)
        ) : (
          <ComingSoon>{m.scope.comingSoon}</ComingSoon>
        )}
      </section>
    </main>
  );
}
