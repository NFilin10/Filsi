import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  paragraphField, photoField, seoField, sourceField, stringsField,
  textField, titleField, translationPreview, translationsField,
} from '../fields'
import {previousSlugsField, slugField} from '../objects/route-fields'

export const project = defineType({
  name: 'project',
  title: 'Projekt',
  type: 'document',
  fields: [
    sourceField,
    defineField({name: 'category', title: 'Kategooria', type: 'reference', to: [{type: 'projectCategory'}]}),
    defineField({name: 'address', title: 'Aadress', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'location', title: 'Asukoht kaardil', type: 'geopoint'}),
    stringsField('completionMonths', 'Tööde lõpetamise kuud (AAAA-KK)'),
    photoField('coverImage', 'Kaanefoto'),
    defineField({
      name: 'gallery',
      title: 'Galerii',
      type: 'array',
      of: [defineArrayMember({type: 'editorialImage'})],
    }),
    translationsField('projectTranslation', [
      titleField,
      slugField,
      previousSlugsField,
      paragraphField('summary', 'Projekti kirjeldus'),
      textField('workType', 'Tööde liik'),
      seoField,
    ]),
  ],
  preview: {
    select: {...translationPreview.select, media: 'coverImage'},
  },
})
