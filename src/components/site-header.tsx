"use client";

import {ArrowUpRight, Globe2, Menu, X} from "lucide-react";
import {useLocale, useTranslations} from "next-intl";
import Link from "next/link";
import {useParams} from "next/navigation";
import {useRef, useState} from "react";
import {company, navigation} from "@/content/company";
import {getPathname, usePathname, type SitePage} from "@/i18n/navigation";
import {routing} from "@/i18n/routing";
import type {LocalizedRecord} from "@/sanity/lib/localized-routes";
import {Brand} from "./brand";

export function SiteHeader({records}: {records: LocalizedRecord[]}) {
  const pathname = usePathname();
  const {slug} = useParams<{slug?: string}>();
  const locale = useLocale();
  const t = useTranslations();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const record = slug ? records.find((item) => item.pathname === pathname && item.slugs[locale] === slug) : undefined;

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="site-width header-inner">
        <Brand />
        <button
          className="icon-button menu-button"
          type="button"
          ref={menuButton}
          aria-label={t(menuOpen ? "header.closeMenu" : "header.openMenu")}
          aria-expanded={menuOpen}
          aria-controls="header-panel"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div className="header-panel" id="header-panel" data-open={menuOpen}>
          <nav aria-label={t("header.mainMenu")}>
            {navigation.map(({href, key}) => (
              <Link
                className="nav-link"
                key={key}
                href={getPathname({locale, href})}
                aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined}
                onClick={closeMenu}
              >
                {t(`navigation.${key}`)}
              </Link>
            ))}
          </nav>
          <div className="language-switch" role="group" aria-label={t("header.siteLanguage")}>
            <Globe2 size={16} aria-hidden="true" />
            {routing.locales.map((language) => {
              const label = `${language.toUpperCase()} – ${t(`header.languageNames.${language}`)}`;
              if (language === locale) {
                return <span key={language} className="language-current" aria-current="true"><span aria-hidden="true">{language.toUpperCase()}</span><span className="sr-only">{label}</span></span>;
              }
              const otherSlug = record?.slugs[language];
              const destination = record
                ? otherSlug && getPathname({locale: language, href: {pathname: record.pathname, params: {slug: otherSlug}}})
                : !slug && getPathname({locale: language, href: pathname as SitePage});
              return destination ? (
                <Link key={language} className="language-button" href={destination} hrefLang={language} lang={language} aria-label={label} onClick={closeMenu}>
                  {language.toUpperCase()}
                </Link>
              ) : null;
            })}
          </div>
          <a
            className="button button-header"
            href={pathname === "/kontakt" ? `mailto:${company.email}?subject=${encodeURIComponent(t("contact.quoteEmailSubject"))}` : "#kontakt"}
            onClick={closeMenu}
          >
            {t("actions.requestQuote")} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
