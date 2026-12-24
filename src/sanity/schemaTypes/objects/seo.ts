import {defineType} from 'sanity'
import {paragraphField, photoField, textField} from '../fields'

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fields: [
    textField('metaTitle', 'SEO pealkiri'),
    paragraphField('metaDescription', 'SEO kirjeldus'),
    photoField('socialImage', 'Jagamispilt'),
  ],
})
