import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { contact } from "@/content/contact";
import { site } from "@/data/site";
import { ContactForm } from "@/components/ContactForm";
import { ICON_STROKE } from "@/components/icons";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionIntro } from "@/components/Section";

export const Route = createFileRoute("/contact")({
  head: () =>
    innerPageHead(seo.contact.page, seo.contact.description, "/contact", {
      pageType: "ContactPage",
    }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={contact.title} />

      <Section>
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="flex flex-col gap-12 lg:col-span-5">
            <div>
              <SectionIntro label={contact.email.label} headingId="email-title" />
              <a
                href={`mailto:${site.contactEmail}`}
                className="text-link inline-flex min-h-11 items-center gap-3 text-xl break-all"
              >
                <Mail aria-hidden="true" size={28} strokeWidth={ICON_STROKE} className="shrink-0" />
                {site.contactEmail}
              </a>
            </div>
            <div>
              <SectionIntro label={contact.whoFor.label} headingId="who-title" />
              <ul role="list" className="border-t border-navy">
                {contact.whoFor.groups.map((g) => (
                  <li key={g} className="border-b border-navy py-3 text-lg text-navy">
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionIntro label={contact.form.label} headingId="form-title" />
            <ContactForm />
          </div>
        </div>
      </Section>
    </main>
  );
}
