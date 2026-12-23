import type {Metadata} from 'next'
import {company} from '@/content/company'
import type {Seo} from '../sanity.types'
import {editorialPhoto} from './image'

export const siteSocialPhoto = {src: '/media/social-cover.jpg', alt: 'Välialajaam õhtuhämaruses'}

export function seoValues(
  seo: Seo | null | undefined,
  defaults: {title: string; description: string; image?: {src: string; alt: string}},
) {
  return {
    title: seo?.metaTitle || defaults.title,
    description: seo?.metaDescription || defaults.description,
    image: editorialPhoto(seo?.socialImage, 1200, 630) ?? defaults.image ?? siteSocialPhoto,
  }
}

export function siteMetadata(url: string, values: ReturnType<typeof seoValues>): Metadata {
  const {title, description, image} = values
  return {
    title,
    description,
    alternates: {canonical: url},
    openGraph: {
      title, description, url, locale: 'et_EE', siteName: company.name, type: 'website',
      images: [{url: image.src, alt: image.alt}],
    },
    twitter: {card: 'summary_large_image', title, description, images: [image.src]},
  }
}
