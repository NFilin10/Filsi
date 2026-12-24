import { ArrowUp } from "lucide-react";
import {getLocale, getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import { company, navigation } from "../content/company";
import { Brand } from "./brand";

export async function SiteFooter() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations()]);
  const year = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    timeZone: "Europe/Tallinn",
  }).format(new Date());

  return (
    <footer className="site-footer">
      <div className="site-width">
        <div className="footer-main">
          <Brand />
          <nav aria-label={t("footer.menu")}>
            {navigation.map(({ href, key }) => <Link className="nav-link" key={href} href={href}>{t(`navigation.${key}`)}</Link>)}
          </nav>
          <a className="text-link" href="#algus">{t("footer.backToTop")} <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
        <div className="footer-meta">
          <p>© {year} {company.name}</p>
          <p>{t("companyFacts.registryCode")} {company.registryCode}</p>
        </div>
      </div>
    </footer>
  );
}
