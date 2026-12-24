import {cache} from 'react'
import {getLocale} from 'next-intl/server'
import {servicePath} from '@/i18n/navigation'
import {siteDocuments} from '../site-documents'
import {editorialPhoto} from './image'
import {sanityFetch} from './live'
import {ABOUT_QUERY, CONTACT_QUERY, HOME_QUERY, PROJECTS_QUERY, SERVICES_QUERY} from './queries/site'

export const getHome = cache(async () => (await sanityFetch({
  query: HOME_QUERY, params: {id: siteDocuments.homePage.id, language: await getLocale()}, stega: false,
})).data)

export const getAbout = cache(async () => (await sanityFetch({
  query: ABOUT_QUERY, params: {id: siteDocuments.aboutPage.id, language: await getLocale()}, stega: false,
})).data)

export const getContact = cache(async () => (await sanityFetch({
  query: CONTACT_QUERY, params: {id: siteDocuments.contactPage.id, language: await getLocale()}, stega: false,
})).data)

export const getProjects = cache(async () => {
  const locale = await getLocale()
  const {data} = await sanityFetch({
    query: PROJECTS_QUERY, params: {id: siteDocuments.projectsPage.id, language: locale}, stega: false,
  })

  const projects = data.projects.flatMap((entry) => {
    const slug = entry.copy?.slug?.current
    const name = entry.copy?.title
    if (!slug || !name) return []

    const {lat, lng} = entry.location ?? {}
    const coordinates: [number, number] | null = lat != null && lng != null ? [lat, lng] : null
    return [{
      id: entry._id,
      sourceKey: entry.sourceKey,
      slug,
      aliases: entry.copy?.previousSlugs ?? [],
      name,
      category: entry.category ?? '',
      address: entry.address ?? '',
      description: entry.copy?.summary ?? '',
      workType: entry.copy?.workType,
      completed: (entry.completionMonths ?? []).filter((month) => /^\d{4}-(0[1-9]|1[0-2])$/.test(month)),
      coordinates,
      cover: editorialPhoto(entry.coverImage, locale),
      gallery: (entry.gallery ?? []).flatMap((image) => {
        const photo = editorialPhoto(image, locale)
        return photo ? [{...photo, key: image._key}] : []
      }),
      seo: entry.copy?.seo,
    }]
  })
  return {copy: data.copy, projects}
})

export type WebsiteProject = Awaited<ReturnType<typeof getProjects>>['projects'][number]
export type MappedProject = WebsiteProject & {coordinates: [number, number]}

export const getServices = cache(async () => {
  const locale = await getLocale()
  const {data} = await sanityFetch({
    query: SERVICES_QUERY, params: {id: siteDocuments.servicesPage.id, language: locale}, stega: false,
  })

  const services = data.services.flatMap((entry) => {
    const copy = entry.copy
    const slug = copy?.slug?.current
    if (!copy?.title || !slug) return []

    return [{
      id: entry._id,
      sourceKey: entry.sourceKey,
      slug,
      aliases: copy.previousSlugs ?? [],
      href: servicePath(slug, locale),
      title: copy.title,
      cardTitle: copy.cardTitle || copy.title,
      summary: copy.cardSummary || copy.intro || '',
      photo: editorialPhoto(entry.cardImage, locale),
      scenePreview: editorialPhoto(entry.scenePreview, locale, 1400),
      sceneKey: entry.sceneKey,
      copy,
    }]
  })

  const byId = new Map(services.map((service) => [service.id, service]))
  const select = (ids: string[] | null | undefined) => (ids ?? []).flatMap((id) => {
    const service = byId.get(id)
    return service ? [service] : []
  })

  return {
    copy: data.catalog?.copy,
    cover: editorialPhoto(data.catalog?.coverImage, locale),
    main: select(data.catalog?.mainIds),
    other: select(data.catalog?.otherIds),
    services,
  }
})

export type WebsiteService = Awaited<ReturnType<typeof getServices>>['services'][number]
