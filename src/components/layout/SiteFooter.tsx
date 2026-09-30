import { Link } from "@tanstack/react-router";
import { footer, navigation, nonAffiliation } from "@/content/shared";
import { site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer>
      <p>
        {footer.contactLabel}: <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
      </p>
      <p>
        {footer.workWithUsLine} <Link to="/partners">{footer.workWithUsAction}</Link>
      </p>
      <nav aria-label="Footer">
        <ul>
          {navigation.map((item) => (
            <li key={item.to}>
              <Link to={item.to}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>{nonAffiliation}</p>
      <Link to="/privacy">{footer.privacyLink}</Link>
      <p>
        © {new Date().getFullYear()} {site.siteName}
      </p>
    </footer>
  );
}
