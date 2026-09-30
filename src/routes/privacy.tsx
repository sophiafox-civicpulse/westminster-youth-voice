import { createFileRoute } from "@tanstack/react-router";
import { privacy } from "@/content/privacy";
import { site } from "@/data/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: `${privacy.title} — ${site.siteName}` }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { survey, contactForm, cookies, providers, contact } = privacy.sections;
  return (
    <main id="main">
      <h1>{privacy.title}</h1>
      <p>
        {privacy.lastUpdatedLabel}: <time dateTime={site.lastUpdated}>{site.lastUpdated}</time>
      </p>
      {[survey, contactForm, cookies, providers].map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
      <section>
        <h2>{contact.heading}</h2>
        <p>
          {contact.paragraphs[0]} <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
        </p>
      </section>
    </main>
  );
}
