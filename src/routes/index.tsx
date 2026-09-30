import { createFileRoute, Link } from "@tanstack/react-router";
import { home } from "@/content/home";
import { isLineShown } from "@/content/types";
import { DimensionList } from "@/components/DimensionList";
import { WardList } from "@/components/WardList";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const [label, headline] = home.headline.split(": ");
  return (
    <main id="main">
      <section>
        <p>{label}</p>
        <h1>{headline}</h1>
        <WardList />
        <p>{home.wardLegend}</p>
        <p>{home.subheading}</p>
        <Link to={home.actions.primary.to}>{home.actions.primary.label}</Link>{" "}
        <Link to={home.actions.secondary.to}>{home.actions.secondary.label}</Link>
      </section>

      <section>
        <p>{home.measure.label}</p>
        <h2>{home.measure.heading}</h2>
        <DimensionList comingSoon={home.measure.comingSoon} />
        <Link to="/about">{home.measure.linkLabel}</Link>
      </section>

      <section>
        <p>{home.question.label}</p>
        <h2>{home.question.text}</h2>
      </section>

      <section>
        <p>{home.workWithUs.label}</p>
        <h2>{home.workWithUs.heading}</h2>
        <ul>
          {home.workWithUs.audiences.map((a) => (
            <li key={a.id}>
              <h3>{a.name}</h3>
              <p>{a.ask}</p>
            </li>
          ))}
        </ul>
        {isLineShown(home.workWithUs.partnerBenefit) && (
          <p>{home.workWithUs.partnerBenefit.text}</p>
        )}
        <Link to={home.workWithUs.linkTo}>{home.workWithUs.linkLabel}</Link>
      </section>
    </main>
  );
}
