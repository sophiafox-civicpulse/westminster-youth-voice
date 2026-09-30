import { createFileRoute } from "@tanstack/react-router";
import { contact } from "@/content/contact";
import { site } from "@/data/site";
import { ContactFormSlot } from "@/components/ContactFormSlot";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: `${contact.title} — ${site.siteName}` }] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main id="main">
      <h1>{contact.title}</h1>

      <section>
        <h2>{contact.email.label}</h2>
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
      </section>

      <section>
        <h2>{contact.whoFor.label}</h2>
        <ul>
          {contact.whoFor.groups.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{contact.form.label}</h2>
        <ContactFormSlot />
      </section>
    </main>
  );
}
