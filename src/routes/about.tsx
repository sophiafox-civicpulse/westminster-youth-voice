import { createFileRoute } from "@tanstack/react-router";
import { about, aboutIntro } from "@/content/about";
import { buttons } from "@/content/shared";
import { hasValue, site } from "@/data/site";
import { ComingSoon } from "@/components/ComingSoon";
import { DimensionList } from "@/components/DimensionList";
import { ExternalAction } from "@/components/ExternalAction";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: `${about.title} — ${site.siteName}` }] }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main id="main">
      <h1>{about.title}</h1>
      <p>{about.subtitle}</p>
      <p>
        {aboutIntro().map((part, i) => (
          <span key={i}>
            {part.text}
            {part.source && (
              <>
                {" "}
                (<a href={part.source.url}>{part.source.name}</a>)
              </>
            )}
          </span>
        ))}
      </p>

      <section>
        <h2>{about.question.label}</h2>
        <p>{about.question.text}</p>
      </section>

      <section>
        <p>{about.dimensions.label}</p>
        <h2>{about.dimensions.heading}</h2>
        <DimensionList comingSoon={about.dimensions.comingSoon} />
      </section>

      <section>
        <h2>{about.team.label}</h2>
        <h3>{about.team.name}</h3>
        <p>{about.team.role}</p>
        {about.team.bio ? (
          <p>{about.team.bio}</p>
        ) : (
          <ComingSoon>{about.team.bioComingSoon}</ComingSoon>
        )}
      </section>

      <section>
        <h2>{about.independence.label}</h2>
        <p>{about.independence.text}</p>
      </section>

      <section>
        <h2>{about.brief.label}</h2>
        {!hasValue(site.briefUrl) && <ComingSoon>{about.brief.comingSoon}</ComingSoon>}
        <ExternalAction
          href={site.briefUrl}
          label={buttons.downloadBrief}
          disabledLabel={buttons.briefComingSoon}
        />
      </section>
    </main>
  );
}
