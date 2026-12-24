import {defineType} from 'sanity'
import {
  introField, itemsField, paragraphField, photoField, referencesField, seoField,
  textField, titleField, titledText, translationPreview, translationsField,
} from '../fields'

export const servicesPage = defineType({
  name: 'servicesPage',
  title: 'Teenuste ülevaade',
  type: 'document',
  fields: [
    photoField('coverImage', 'Kaanefoto'),
    referencesField('mainServices', 'Põhiteenused', 'service'),
    referencesField('otherServices', 'Lisateenused', 'service'),
    translationsField('servicesPageTranslation', [
      titleField,
      introField,
      textField('mainHeading', 'Põhiteenuste pealkiri'),
      textField('additionalHeading', 'Lisateenuste pealkiri'),
      paragraphField('additionalIntro', 'Lisateenuste sissejuhatus'),
      textField('workflowHeading', 'Tööprotsessi pealkiri'),
      itemsField('workflow', 'Tööprotsessi etapid', titledText),
      seoField,
    ]),
  ],
  preview: translationPreview,
})
