import { ArrowUp } from "lucide-react";
import Link from "next/link";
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
            {navigation.map(({ href, label }) => <Link className="nav-link" key={href} href={href}>{label}</Link>)}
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
