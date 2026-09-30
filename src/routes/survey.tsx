import { createFileRoute, Link } from "@tanstack/react-router";
import { survey } from "@/content/survey";
import { buttons } from "@/content/shared";
import { site, hasValue } from "@/data/site";
import { ExternalAction } from "@/components/ExternalAction";

export const Route = createFileRoute("/survey")({
  head: () => ({ meta: [{ title: `${survey.title} — ${site.siteName}` }] }),
  component: SurveyPage,
});

function SurveyPage() {
  return (
    <main id="main">
      <h1>{survey.title}</h1>
      <p>{survey.subtitle}</p>
      <p>{survey.intro}</p>

      <section>
        <h2>{survey.whoFor.label}</h2>
        <p>{survey.whoFor.text}</p>
      </section>

      <section>
        <p>{survey.covers.label}</p>
        <h2>{survey.covers.heading}</h2>
        <ol>
          {survey.covers.sections.map((s) => (
            <li key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.summary}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{survey.answers.label}</h2>
        <ul>
          {survey.answers.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p>
          {survey.answers.privacyLead} <Link to="/privacy">{survey.answers.privacyLink}</Link>.
        </p>
      </section>

      <section>
        <h2>{survey.start.label}</h2>
        <ExternalAction
          href={site.surveyUrl}
          label={buttons.takeSurvey}
          disabledLabel={buttons.surveyOpeningSoon}
        />
        {!hasValue(site.surveyUrl) && <p>{buttons.surveyLinkNote}</p>}
      </section>
    </main>
  );
}
