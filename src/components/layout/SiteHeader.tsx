import { Link } from "@tanstack/react-router";
import { navigation } from "@/content/shared";
import { site } from "@/data/site";

export function SiteHeader() {
  return (
    <header>
      <Link to="/">{site.shortName}</Link>
      <nav aria-label="Main">
        <ul>
          {navigation.map((item) => (
            <li key={item.to}>
              <Link to={item.to}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
