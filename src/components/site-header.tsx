"use client";

import { ArrowUpRight, Globe2, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { contactPath, inquiryLink, navigation } from "../content/company";
import { Brand } from "./brand";

const languages = {
  en: { label: "English", message: "The English version is not available yet." },
  ru: { label: "Русский", message: "Русская версия пока недоступна." },
};

type Language = keyof typeof languages;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [language, setLanguage] = useState<Language | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMenuOpen(false);
    setLanguage(null);
  }

  return (
    <header
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (language) setLanguage(null);
        else if (menuOpen) {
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
          aria-label={menuOpen ? "Sulge menüü" : "Ava menüü"}
          aria-expanded={menuOpen}
          aria-controls="header-panel"
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div className="header-panel" id="header-panel" data-open={menuOpen}>
          <nav aria-label="Peamenüü">
            {navigation.map(({ href, label }) => (
              <Link
                className="nav-link"
                key={href}
                href={pathname === "/" && href.startsWith("/#") ? href.slice(1) : href}
                aria-current={pathname === href ? "page" : pathname.startsWith(`${href.replace("/#", "/")}/`) ? "location" : undefined}
                onClick={closeMenu}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="language-switch" role="group" aria-label="Lehe keel">
            <Globe2 size={16} aria-hidden="true" />
            <span className="language-current" aria-current="true">ET<span className="sr-only"> – eesti keel</span></span>
            {(Object.keys(languages) as Language[]).map((code) => (
              <button
                className="language-button"
                type="button"
                key={code}
                lang={code}
                aria-label={`${code.toUpperCase()} – ${languages[code].label}`}
                aria-expanded={language === code}
                aria-controls="language-status"
                onClick={() => setLanguage(language === code ? null : code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
            <div id="language-status" className="language-status" role="status" lang={language ?? "et"}>
              {language ? languages[language].message : null}
            </div>
          </div>
          <a
            className="button button-header"
            href={pathname === contactPath ? inquiryLink : "#kontakt"}
            onClick={closeMenu}
          >
            Küsi pakkumist <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
