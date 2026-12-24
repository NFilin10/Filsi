import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'
import type {EditorialImage} from '../sanity.types'
import type {SiteLocale} from '@/i18n/routing'

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId, dataset })

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source)
}

export type WebsitePhoto = {
  src: string
  alt: string
  width: number
  height: number
}

export function editorialPhoto(
  image: EditorialImage | null | undefined,
  locale: SiteLocale,
  width = 1600,
  height?: number,
): WebsitePhoto | undefined {
  if (!image?.asset?._ref) return

  const [, originalWidth, originalHeight] = image.asset._ref.match(/-(\d+)x(\d+)-/) ?? []
  const url = urlFor(image).auto('format').width(width)
  return {
    src: (height ? url.height(height).fit('crop') : url).url(),
    alt: image.alt?.[locale] ?? '',
    width: height ? width : Number(originalWidth) || width,
    height: height ?? (Number(originalHeight) || width),
  }
}
