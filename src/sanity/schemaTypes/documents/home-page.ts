import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  itemsField, objectField, photoField, seoField, textField,
  titledText,
} from '../fields'

export const homePage = defineType({
    name: 'homePage',
    title: 'Avaleht',
    type: 'document',
    fields: [
        defineField({
            name: 'translations',
            title: 'Keeleversioonid',
            type: 'array',
            initialValue: [
                {_key: 'et', _type: 'homeTranslation', language: 'et'},
            ],
            validation: (rule) => rule.required().min(1),
            of: [
                defineArrayMember({
                    name: 'homeTranslation',
                    title: 'Keeleversioon',
                    type: 'object',
                    fields: [
                        defineField({
                            name: 'language',
                            title: 'Keel',
                            type: 'string',
                            options: {
                                list: [
                                    {title: 'Eesti', value: 'et'},
                                    {title: 'English', value: 'en'},
                                    {title: 'Русский', value: 'ru'},
                                ],
                            },
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'heroTitle',
                            title: 'Pealkirja esimene rida',
                            type: 'string',
                            validation: (rule) => rule.required(),
                        }),
                        defineField({
                            name: 'heroAccent',
                            title: 'Pealkirja esiletõstetud rida',
                            type: 'string',
                        }),
                        defineField({
                            name: 'heroIntro',
                            title: 'Sissejuhatus',
                            type: 'text',
                            rows: 3,
                            validation: (rule) => rule.required(),
                        }),
                        textField('heroQuoteLabel', 'Päringu nupp'),
                        textField('heroServicesLabel', 'Teenuste nupp'),
                        itemsField('facts', 'Filsi lühidalt', [
                            textField('label', 'Nimetus'),
                            textField('value', 'Väärtus'),
                        ]),
                        objectField('about', 'Ettevõtte lühitutvustus', [
                            ...titledText,
                            textField('eyebrow', 'Rubriik'),
                            itemsField('highlights', 'Tugevused', titledText),
                        ]),
                        objectField('servicesIntro', 'Teenuste tutvustus', titledText),
                        objectField('projectsIntro', 'Projektide tutvustus', [
                            ...titledText,
                            textField('eyebrow', 'Rubriik'),
                            textField('buttonText', 'Nupu tekst'),
                        ]),
                        textField('partnersHeading', 'Partnerite ploki pealkiri'),
                        seoField,
                    ],
                    preview: {
                        select: {title: 'heroTitle', subtitle: 'language'},
                    },
                }),
            ],
        }),
        photoField('heroPoster', 'Avavideo kaanepilt'),
        defineField({
            name: 'featuredProjects',
            title: 'Avalehe projektid',
            type: 'array',
            of: [defineArrayMember({type: 'reference', to: [{type: 'project'}]})],
            validation: (rule) => rule.min(3).max(3).unique(),
        }),
        itemsField('partners', 'Koostööpartnerid', [
            textField('name', 'Nimi'),
            photoField('logo', 'Logo'),
        ]),
    ],
})
