import type {Metadata} from 'next'
import {company} from '@/content/company'
import {siteUrl} from '@/content/seo'
import {getPathname, type LocalizedHref} from '@/i18n/navigation'
import {routing, type SiteLocale} from '@/i18n/routing'
import type {Seo} from '../sanity.types'
import {editorialPhoto} from './image'

export function seoValues(
  locale: SiteLocale,
  seo: Seo | null | undefined,
  defaults: {title: string; description: string; image?: {src: string; alt: string}},
) {
  return {
    title: seo?.metaTitle || defaults.title,
    description: seo?.metaDescription || defaults.description,
    image: editorialPhoto(seo?.socialImage, locale, 1200, 630) ?? defaults.image ?? {
      src: '/media/social-cover.jpg',
      alt: locale === 'et' ? 'Välialajaam õhtuhämaruses' : 'Outdoor substation at dusk',
    },
  }
}

export function absolutePage(locale: SiteLocale, href: LocalizedHref): string {
  return new URL(getPathname({locale, href}), siteUrl).href
}

export function alternatePages(href: LocalizedHref, slugs?: Partial<Record<SiteLocale, string>>) {
  const links: Record<string, string> = {}
  for (const language of routing.locales) {
    if (typeof href === 'string') {
      links[language] = absolutePage(language, href)
    } else {
      const slug = slugs?.[language]
      if (slug) links[language] = absolutePage(language, {...href, params: {slug}})
    }
  }
  if (links.et) links['x-default'] = links.et
  return links
}

export function siteMetadata(
  locale: SiteLocale,
  href: LocalizedHref,
  {title, description, image}: ReturnType<typeof seoValues>,
  slugs?: Partial<Record<SiteLocale, string>>,
): Metadata {
  const url = absolutePage(locale, href)
  return {
    title,
    description,
    alternates: {canonical: url, languages: alternatePages(href, slugs)},
    openGraph: {
      title, description, url, locale: locale === 'et' ? 'et_EE' : 'en_GB', siteName: company.name, type: 'website',
      images: [{url: image.src, alt: image.alt}],
    },
    twitter: {card: 'summary_large_image', title, description, images: [image.src]},
  }
}
