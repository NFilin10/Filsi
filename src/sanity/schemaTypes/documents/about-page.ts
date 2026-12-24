import {defineType} from 'sanity'
import {
  headingField, introField, itemsField, objectField, paragraphField, photoField,
  richTextField, seoField, stringsField, textField, titleField, translationPreview,
  translationsField,
} from '../fields'

export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'Ettevõttest',
  type: 'document',
  fields: [
    photoField('heroImage', 'Avavaate foto'),
    photoField('timelineImage', 'Ajajoone foto'),
    itemsField('equipment', 'Ehitusmasinad', [
      textField('model', 'Mudel'),
      photoField('image', 'Masina foto'),
      translationsField('equipmentTranslation', [
        textField('title', 'Töö nimetus'),
        paragraphField('description', 'Kirjeldus'),
      ]),
    ]),
    translationsField('aboutTranslation', [
      titleField,
      introField,
      textField('timelineHeading', 'Ajajoone pealkiri'),
      itemsField('timeline', 'Ajaloo peatükid', [
        headingField,
        textField('anchor', 'Püsiv ankur'),
        stringsField('anchorAliases', 'Varasemad ankrud'),
        richTextField('body', 'Tekst'),
      ]),
      objectField('approach', 'Töökorraldus', [headingField, richTextField('body', 'Tekst')]),
      objectField('purpose', 'Eesmärk', [headingField, richTextField('body', 'Tekst')]),
      objectField('companyFacts', 'Filsi lühidalt', [
        headingField,
        itemsField('items', 'Andmed', [
          textField('label', 'Nimetus'),
          textField('value', 'Väärtus'),
        ]),
        textField('registryLink', 'Äriregistri link'),
      ]),
      textField('equipmentHeading', 'Tehnika ploki pealkiri'),
      paragraphField('equipmentIntro', 'Tehnika tutvustus'),
      textField('equipmentCredit', 'Fotode allikas'),
      seoField,
    ]),
  ],
  preview: translationPreview,
})
