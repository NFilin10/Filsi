import {defineQuery} from 'next-sanity'

export const HOME_QUERY = defineQuery(`*[_id == $id && _type == "homePage"][0]{
  "copy": translations[language == $language][0],
  heroPoster,
  "featuredIds": featuredProjects[]._ref,
  partners[]{_key, name, logo}
}`)

export const ABOUT_QUERY = defineQuery(`*[_id == $id && _type == "aboutPage"][0]{
  "copy": translations[language == $language][0],
  heroImage,
  timelineImage,
  equipment[]{_key, model, image, "copy": translations[language == $language][0]}
}`)

export const CONTACT_QUERY = defineQuery(`*[_id == $id && _type == "contactPage"][0]{
  "copy": translations[language == $language][0],
  details{phone, email, address, registryCode, registryLink}
}`)

export const PROJECTS_QUERY = defineQuery(`{
  "copy": *[_id == $id && _type == "projectsPage"][0].translations[language == $language][0],
  "projects": *[_type == "project" && defined(translations[language == $language && defined(slug.current)][0])] | order(_createdAt asc) {
    _id, sourceKey, address, location, completionMonths, coverImage, gallery,
    "category": category->translations[language == $language][0].title,
    "copy": translations[language == $language && defined(slug.current)][0]
  }
}`)

export const SERVICES_QUERY = defineQuery(`{
  "catalog": *[_id == $id && _type == "servicesPage"][0]{
    "copy": translations[language == $language][0],
    coverImage,
    "mainIds": mainServices[]._ref,
    "otherIds": otherServices[]._ref
  },
  "services": *[_type == "service" && defined(translations[language == $language && defined(slug.current)][0])] | order(_createdAt asc) {
    _id, sourceKey, sceneKey, cardImage, scenePreview,
    "copy": translations[language == $language && defined(slug.current)][0]
  }
}`)

export const PUBLIC_ROUTES_QUERY = defineQuery(`*[
  _type in ["project", "service"] &&
  defined(translations[defined(title) && defined(slug.current)][0])
] {
  _id, _type,
  "translations": translations[defined(title) && defined(slug.current)]{language, "slug": slug.current}
}`)
