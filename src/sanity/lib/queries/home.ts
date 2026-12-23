import {defineQuery} from 'next-sanity'

export const HOME_HERO_QUERY = defineQuery(`
  *[_type == "homePage"][0].translations[language == $language][0] {
    heroTitle,
    heroAccent,
    heroIntro
  }
`)