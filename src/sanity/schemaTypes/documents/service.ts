import {defineType} from 'sanity'
import {
  introField, itemsField, objectField, paragraphField, photoField, richTextField,
  seoField, slugField, sourceField, textField, titleField, titledText,
  translationPreview, translationsField,
} from '../fields'

export const service = defineType({
  name: 'service',
  title: 'Teenus',
  type: 'document',
  fields: [
    sourceField,
    textField('sceneKey', '3D-stseeni tunnus'),
    photoField('cardImage', 'Kaardifoto'),
    photoField('scenePreview', '3D-stseeni eelvaade'),
    translationsField('serviceTranslation', [
      titleField,
      slugField,
      introField,
      textField('cardTitle', 'Kaardi pealkiri'),
      paragraphField('cardSummary', 'Kaardi kirjeldus'),
      textField('workHeading', 'Tööde ploki pealkiri'),
      itemsField('workItems', 'Tööd', titledText),
      objectField('expertise', 'Kogemus', [titleField, richTextField('body', 'Tekst')]),
      paragraphField('inquiryText', 'Päringu tekst'),
      seoField,
    ]),
  ],
  preview: {
    select: {...translationPreview.select, media: 'cardImage'},
  },
})
