import { createFileRoute, Link } from "@tanstack/react-router";
import { partners } from "@/content/partners";
import { isLineShown } from "@/content/types";
import { buttons } from "@/content/shared";
import { site } from "@/data/site";
import { ComingSoon } from "@/components/ComingSoon";
import { ExternalAction } from "@/components/ExternalAction";

export const Route = createFileRoute("/partners")({
  head: () => ({ meta: [{ title: `${partners.title} — ${site.siteName}` }] }),
  component: PartnersPage,
});

function PartnersPage() {
  return (
    <main id="main">
      <h1>{partners.title}</h1>

      <section>
        <p>{partners.lookingFor.label}</p>
        <h2>{partners.lookingFor.heading}</h2>
        <ul>
          {partners.lookingFor.groups.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {isLineShown(partners.partnerBenefit) && <p>{partners.partnerBenefit.text}</p>}
        <Link to={partners.actions.getInTouch.to}>{partners.actions.getInTouch.label}</Link>{" "}
        <ExternalAction
          href={site.briefUrl}
          label={buttons.downloadBrief}
          disabledLabel={buttons.briefComingSoon}
        />
      </section>

      <section>
        <h2>{partners.listed.label}</h2>
        <ComingSoon>{partners.listed.empty}</ComingSoon>
      </section>
    </main>
  );
}
