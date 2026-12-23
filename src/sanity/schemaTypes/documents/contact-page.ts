import {defineType} from 'sanity'
import {
  introField, objectField, richTextField, seoField, textField, titleField, titledText,
  translationPreview, translationsField,
} from '../fields'

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Kontakt',
  type: 'document',
  fields: [
    objectField('details', 'Kontaktandmed', [
      textField('phone', 'Telefon'),
      textField('email', 'E-post'),
      textField('address', 'Aadress'),
      textField('registryCode', 'Registrikood'),
      textField('registryLink', 'Äriregistri link'),
    ]),
    translationsField('contactPageTranslation', [
      titleField,
      introField,
      textField('formTitle', 'Vormi pealkiri'),
      richTextField('formNotice', 'Vormi teade'),
      objectField('inquiryBlock', 'Korduv kontaktiplokk', [
        ...titledText,
        textField('buttonText', 'Nupu tekst'),
      ]),
      seoField,
    ]),
  ],
  preview: translationPreview,
})
