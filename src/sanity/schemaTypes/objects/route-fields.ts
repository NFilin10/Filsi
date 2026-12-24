import {defineField} from 'sanity'
import {stringsField} from '../fields'

export const slugField = defineField({
  name: 'slug',
  title: 'URL-i osa',
  type: 'slug',
  options: {
    source: (_document, context) => (context.parent as {title?: string} | undefined)?.title ?? '',
    isUnique: async (slug, context) => {
      const document = context.document
      const language = (context.parent as {language?: string} | undefined)?.language
      if (!document || !language) return true

      const id = document._id?.replace(/^(drafts\.|versions\.[^.]+\.)/, '') ?? ''
      const client = context.getClient({apiVersion: '2025-08-15'}).withConfig({perspective: 'raw'})
      const taken = await client.fetch<boolean>(`defined(*[
        _type == $type && !sanity::versionOf($id) &&
        (defined(translations[language == $language && (slug.current == $slug || $slug in previousSlugs)][0]) ||
          ($language == "et" && sourceKey == $source))
      ][0]._id)`, {
        type: document._type, id, language, slug,
        source: `/${document._type === 'project' ? 'projektid' : 'teenused'}/${slug}`,
      })
      return !taken
    },
  },
  validation: (rule) => rule.required().custom((value) =>
    !value?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current) ||
      'Kasuta väiketähti, numbreid ja sidekriipse.',
  ),
})

export const previousSlugsField = {
  ...stringsField('previousSlugs', 'Varasemad URL-i osad'),
  description: 'Lisa siia sama keele vanad URL-i osad, mida tuleb uuele aadressile suunata.',
}
