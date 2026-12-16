import { ArrowUp } from "lucide-react";
import { company, navigation } from "../content/company";
import { Brand } from "./brand";

export function SiteFooter() {
  const year = new Intl.DateTimeFormat("et-EE", {
    year: "numeric",
    timeZone: "Europe/Tallinn",
  }).format(new Date());

  return (
    <footer className="site-footer">
      <div className="site-width">
        <div className="footer-main">
          <Brand />
          <nav aria-label="Jaluse menüü">
            {navigation.map(({ id, label }) => <a className="nav-link" key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <a className="text-link" href="#algus">Tagasi üles <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
        <div className="footer-meta">
          <p>© {year} {company.name}</p>
          <p>Registrikood {company.registryCode}</p>
        </div>
      </div>
    </footer>
  );
}
