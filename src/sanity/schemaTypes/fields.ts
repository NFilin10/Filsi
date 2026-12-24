import {defineArrayMember, defineField} from 'sanity'

export const languages = [
  {title: 'Eesti', value: 'et'},
  {title: 'English', value: 'en'},
]

export const languageField = defineField({
  name: 'language',
  title: 'Keel',
  type: 'string',
  options: {list: languages},
  validation: (rule) => rule.required(),
})

export const textField = (name: string, title: string) =>
  defineField({name, title, type: 'string'})

export const paragraphField = (name: string, title: string) =>
  defineField({name, title, type: 'text', rows: 3})

export const photoField = (name: string, title: string) =>
  defineField({name, title, type: 'editorialImage'})

export const richTextField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        marks: {
          annotations: [{
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [defineField({name: 'href', title: 'Aadress', type: 'string'})],
          }],
        },
      }),
    ],
  })

type InlineFields = ReturnType<typeof defineField>[]

export const translationsField = (name: string, fields: InlineFields) =>
  defineField({
    name: 'translations',
    title: 'Keeleversioonid',
    type: 'array',
    initialValue: [{_key: 'et', _type: name, language: 'et'}],
    of: [
      defineArrayMember({
        name,
        title: 'Keeleversioon',
        type: 'object',
        fields: [languageField, ...fields],
        preview: {select: {title: 'title', subtitle: 'language'}},
      }),
    ],
    validation: (rule) => rule.required().min(1).custom((value) => {
      const locales = (value ?? []).map((entry) => (entry as {language?: string}).language);
      return new Set(locales).size === locales.length || 'Igal keelel võib olla ainult üks versioon.';
    }),
  })

export const objectField = (name: string, title: string, fields: InlineFields) =>
  defineField({name, title, type: 'object', fields})

export const itemsField = (name: string, title: string, fields: InlineFields) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({type: 'object', fields})],
  })

export const stringsField = (name: string, title: string) =>
  defineField({name, title, type: 'array', of: [defineArrayMember({type: 'string'})]})

export const referencesField = (name: string, title: string, type: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({type: 'reference', to: [{type}]})],
  })

export const titleField = defineField({
  name: 'title',
  title: 'Pealkiri',
  type: 'string',
  validation: (rule) => rule.required(),
})

export const introField = paragraphField('intro', 'Sissejuhatus')
export const headingField = textField('heading', 'Pealkiri')
export const seoField = defineField({name: 'seo', title: 'SEO', type: 'seo'})
export const sourceField = defineField({
  name: 'sourceKey',
  title: 'Algne tunnus',
  type: 'string',
  hidden: true,
  readOnly: true,
})
export const translationPreview = {
  select: {title: 'translations.0.title', subtitle: 'sourceKey'},
}

export const titledText = [headingField, paragraphField('text', 'Tekst')]
