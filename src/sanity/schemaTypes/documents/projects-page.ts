import {defineType} from 'sanity'
import {
  introField, paragraphField, seoField, textField, titleField, translationPreview,
  translationsField,
} from '../fields'

export const projectsPage = defineType({
  name: 'projectsPage',
  title: 'Projektide ülevaade',
  type: 'document',
  fields: [
    translationsField('projectsPageTranslation', [
      titleField,
      introField,
      textField('catalogHeading', 'Projektide loendi pealkiri'),
      textField('mapHeading', 'Kaardi pealkiri'),
      paragraphField('mapIntro', 'Kaardi sissejuhatus'),
      seoField,
    ]),
  ],
  preview: translationPreview,
})
