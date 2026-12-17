import { pageHead, researchProjectLd, webSiteLd } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Landmark, School, Users } from "lucide-react";
import { home } from "@/content/home";
import { buttons } from "@/content/shared";
import { isLineShown } from "@/content/types";
import { DimensionTiles } from "@/components/DimensionTiles";
import { ICON_STROKE } from "@/components/icons";
import { PillLink } from "@/components/Pill";
import { Section, SectionIntro } from "@/components/Section";
import { getLatestUpdate } from "@/lib/public.functions";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: seo.home.title,
      description: seo.home.description,
      ogDescription: seo.home.ogDescription,
      path: "/",
      jsonLd: [researchProjectLd(), webSiteLd()],
    }),
  loader: () => getLatestUpdate(),
  component: HomePage,
});

const audienceIcons = {
  schools: School,
  "youth-organisations": Users,
  councillors: Building2,
  "youth-council": Landmark,
};

function HomePage() {
  // Sophia's headline, split at the colon: the label above, the display line below.
  const [label = "", headline = ""] = home.headline.split(": ");
  const update = Route.useLoaderData();

  return (
    <main id="main" tabIndex={-1}>
      <section
        aria-labelledby="hero-title"
        className="hero-fit border-b border-navy lg:flex lg:flex-col"
      >
        <div className="grid lg:flex-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto]">
          {/* Navy block: label, display headline, orange rule. */}
          <div className="hero-block hero-pad on-navy flex flex-col justify-center bg-navy py-12 text-paper md:py-14 lg:col-span-12 lg:row-start-1 lg:pt-6 lg:pb-10">
            <h1 id="hero-title" className="hero-intro flex flex-col">
              <span className="sr-only">{home.headline}</span>
              <span className="label text-paper" aria-hidden="true">
                {label}
              </span>
              <span className="display hero-headline mt-6 text-paper" aria-hidden="true">
                {headline}
              </span>
              <span className="mt-8 block h-[6px] w-20 bg-orange lg:mt-6" aria-hidden="true" />
            </h1>
          </div>

          {/* Subheading and actions, full width below the navy block. */}
          <div className="bg-paper lg:col-span-12 lg:row-start-2 lg:border-t lg:border-navy">
            <div className="container-site py-10 md:py-14 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:py-6">
              <p className="max-w-[60ch] text-lg leading-relaxed text-pretty md:text-xl lg:max-w-[68ch] lg:text-base">
                {home.subheading}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-0 lg:shrink-0">
                <PillLink to={home.actions.primary.to}>{home.actions.primary.label}</PillLink>
                <Link
                  to={home.actions.secondary.to}
                  className="text-link inline-flex min-h-11 items-center gap-2"
                >
                  {home.actions.secondary.label}
                  <ArrowRight
                    aria-hidden="true"
                    size={18}
                    strokeWidth={1.5}
                    className="link-arrow"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {update?.published && (
        <section aria-labelledby="update-title" className="border-b border-navy bg-white">
          <div className="container-site flex flex-col gap-3 py-8 md:flex-row md:items-baseline md:gap-10">
            <h2 id="update-title" className="label shrink-0 text-orange-deep">
              {home.latestUpdate.label}
            </h2>
            <p className="measure text-lg">
              <time dateTime={update.update_date} className="tabular font-semibold text-navy">
                {new Date(`${update.update_date}T12:00:00Z`).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </time>{" "}
              — {update.body}
            </p>
          </div>
        </section>
      )}

      <Section labelledBy="what-we-do-title">
        <SectionIntro label={home.whatWeDo.label} headingId="what-we-do-title" />
        <ol role="list" className="grid gap-6 md:grid-cols-3">
          {home.whatWeDo.items.map((item, i) => (
            <li key={item.name} className="flex flex-col gap-4 border-t-4 border-navy pt-6">
              <span className="display tabular text-4xl text-orange-deep" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-sans text-2xl font-semibold text-navy">{item.name}</h3>
              <p className="text-lg leading-relaxed text-ink">{item.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="white" className="border-y border-navy" labelledBy="measure-title">
        <SectionIntro
          label={home.measure.label}
          heading={home.measure.heading}
          headingId="measure-title"
        />
        <DimensionTiles comingSoon={home.measure.comingSoon} linkTo="/methodology" short />
      </Section>

      {/* The one orange block on Home. */}
      <Section tone="orange" labelledBy="question-title">
        <p className="label text-ink">{home.question.label}</p>
        <span className="section-rule mt-3 bg-ink" aria-hidden="true" />
        <h2
          id="question-title"
          className="display-sentence mt-6 text-[2.5rem] text-ink md:text-[3rem] lg:text-[3.5rem]"
        >
          {home.question.text}
        </h2>
      </Section>

      <Section labelledBy="work-title">
        <SectionIntro
          label={home.workWithUs.label}
          heading={home.workWithUs.heading}
          headingId="work-title"
        />
        <ul role="list" className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {home.workWithUs.audiences.map((a, i) => {
            const Icon = audienceIcons[a.id as keyof typeof audienceIcons] ?? Users;
            return (
              <li
                key={a.id}
                className="card-accent flex flex-col gap-4 border border-navy bg-white p-6 lg:p-8"
              >
                <Icon
                  aria-hidden="true"
                  size={36}
                  strokeWidth={ICON_STROKE}
                  className="card-icon text-navy"
                />
                <h3 className="font-sans text-xl font-semibold leading-snug text-navy">{a.name}</h3>
                <p className="text-ink">{a.ask}</p>
                <Link
                  to="/contact"
                  aria-label={`${buttons.getInTouch}: ${a.name}`}
                  className="text-link mt-auto inline-flex min-h-11 items-center gap-2 self-start"
                >
                  {buttons.getInTouch}
                  <ArrowRight
                    aria-hidden="true"
                    size={18}
                    strokeWidth={1.5}
                    className="link-arrow"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
        {isLineShown(home.workWithUs.partnerBenefit) && (
          <p className="measure mt-8 text-lg font-semibold text-navy">
            {home.workWithUs.partnerBenefit.text}
          </p>
        )}
        <div className="mt-10">
          <PillLink to={home.workWithUs.linkTo} variant="secondary">
            {home.workWithUs.linkLabel}
          </PillLink>
        </div>
      </Section>
    </main>
  );
}
