import {defineField, defineType} from 'sanity'
import {languages} from '../fields'

export const editorialImage = defineType({
  name: 'editorialImage',
  title: 'Foto',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternatiivtekst',
      type: 'object',
      fields: languages.map(({title, value}) =>
        defineField({name: value, title, type: 'string'}),
      ),
    }),
  ],
})
