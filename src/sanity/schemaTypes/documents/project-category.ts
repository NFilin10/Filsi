import {defineType} from 'sanity'
import {sourceField, titleField, translationPreview, translationsField} from '../fields'

export const projectCategory = defineType({
  name: 'projectCategory',
  title: 'Projekti kategooria',
  type: 'document',
  fields: [sourceField, translationsField('projectCategoryTranslation', [titleField])],
  preview: translationPreview,
})
