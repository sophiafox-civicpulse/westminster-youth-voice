import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { privacy } from "@/content/privacy";
import { site } from "@/data/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/Section";

export const Route = createFileRoute("/privacy")({
  head: () => innerPageHead(seo.privacy.page, seo.privacy.description, "/privacy"),
  component: PrivacyPage,
});

function formatDate(iso: string) {
  const date = new Date(`${iso}T12:00:00Z`);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function PrivacyPage() {
  const { survey, contactForm, emailUpdates, cookies, providers, contact } = privacy.sections;
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={privacy.title} />
      <Section>
        <p className="label text-orange-deep tabular">
          {privacy.lastUpdatedLabel}{" "}
          <time dateTime={site.lastUpdated}>{formatDate(site.lastUpdated)}</time>
        </p>
        <div className="mt-10 flex max-w-[68ch] flex-col gap-12">
          {[survey, contactForm, emailUpdates, cookies, providers].map((s) => (
            <section key={s.heading}>
              <h2 className="display text-[2rem] md:text-[2.5rem]">{s.heading}</h2>
              <div className="mt-4 flex flex-col gap-4">
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
          <section>
            <h2 className="display text-[2rem] md:text-[2.5rem]">{contact.heading}</h2>
            <p className="mt-4">
              {contact.paragraphs[0]}{" "}
              <a href={`mailto:${site.contactEmail}`} className="text-link">
                {site.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </Section>
    </main>
  );
}
