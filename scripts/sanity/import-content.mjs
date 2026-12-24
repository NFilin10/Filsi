import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {basename, join} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {siteDocuments} from '../../src/sanity/site-documents.ts'

const apply = process.argv.includes('--apply')
const snapshot = process.argv.slice(2).find((arg) => !arg.startsWith('-')) ??
  '/tmp/filsi-bilingual/bilingual.json'
const records = JSON.parse(await readFile(snapshot, 'utf8'))
const client = getCliClient({apiVersion: '2025-08-15'}).withConfig({
  useCdn: false,
  perspective: 'raw',
})

const identity = (type, sourceKey) => JSON.stringify([type, sourceKey])
const isFixed = (record) => Object.hasOwn(siteDocuments, record._type)
const valueKey = (record) => identity(record._type, record.sourceKey)
const fileData = new Map()
const imageIds = new Map()
const documentIds = new Map()
const savedIds = new Set()
const available = new Set(records.filter((record) => !isFixed(record)).map(valueKey))
const mediaTypes = {'.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp'}
const existingHeroFields = new Set(['heroTitle', 'heroAccent', 'heroIntro'])

function visit(value, visitObject) {
  if (!value || typeof value !== 'object') return
  if (!Array.isArray(value)) visitObject(value)
  for (const child of Object.values(value)) visit(child, visitObject)
}

for (const record of records) {
  if (!['et', 'en'].every((language) => record.translations?.some((entry) => entry.language === language))) {
    throw new Error(`Missing Estonian or English copy for ${valueKey(record)}`)
  }
  visit(record, (value) => {
    if (value._assetPath) fileData.set(value._assetPath, null)
    if (value._source && !available.has(identity(...value._source))) {
      throw new Error(`Missing referenced document: ${value._source.join(' ')}`)
    }
  })
}

for (const path of fileData.keys()) {
  if (!path.startsWith('/media/') || path.split('/').includes('..')) {
    throw new Error(`Invalid image path: ${path}`)
  }
  const contentType = mediaTypes[path.slice(path.lastIndexOf('.')).toLowerCase()]
  if (!contentType) throw new Error(`Unsupported image extension: ${path}`)
  const buffer = await readFile(join(process.cwd(), 'public', path))
  const hash = createHash('sha1').update(buffer).digest('hex')
  fileData.set(path, {buffer, hash, contentType})
}

const types = [...new Set(records.map(({_type}) => _type))]
const existing = await client.fetch(
  '*[_type in $types && !(_id in path("versions.**"))]{_id,_type,sourceKey}',
  {types},
)
const existingIds = new Set(existing.map(({_id}) => _id))
for (const entry of existing) {
  if (entry.sourceKey && !entry._id.startsWith('drafts.')) {
    const key = valueKey(entry)
    if (documentIds.has(key)) throw new Error(`Duplicate source key in Sanity: ${key}`)
    documentIds.set(key, entry._id)
  }
}

const hashes = [...new Set([...fileData.values()].map(({hash}) => hash))]
const matchingAssets = await client.fetch(
  '*[_type == "sanity.imageAsset" && sha1hash in $hashes]{_id,sha1hash}',
  {hashes},
)
for (const asset of matchingAssets) imageIds.set(asset.sha1hash, asset._id)

const {projectId, dataset} = client.config()
console.log(`${apply ? 'Import' : 'Dry run'} to ${projectId}/${dataset}`)
console.log(`${records.length} content records, ${hashes.length} unique images, ${imageIds.size} already uploaded`)
if (!apply) process.exit(0)

for (const [path, {buffer, hash, contentType}] of fileData) {
  if (imageIds.has(hash)) continue
  const asset = await client.assets.upload('image', buffer, {filename: basename(path), contentType})
  imageIds.set(hash, asset._id)
  console.log(`Uploaded ${path}`)
}

function resolveValues(value) {
  if (Array.isArray(value)) return value.map(resolveValues)
  if (!value || typeof value !== 'object') return value

  const {_assetPath, _source, ...fields} = value
  const resolved = Object.fromEntries(
    Object.entries(fields).map(([field, entry]) => [field, resolveValues(entry)]),
  )

  if (_assetPath) {
    const _ref = imageIds.get(fileData.get(_assetPath).hash)
    if (!_ref) throw new Error(`Unresolved image: ${_assetPath}`)
    resolved.asset = {_type: 'reference', _ref}
  }
  if (_source) {
    const _ref = documentIds.get(identity(..._source))
    if (!_ref) throw new Error(`Unresolved reference: ${_source.join(' ')}`)
    resolved._ref = _ref
  }

  return resolved
}

async function fillFixedDocument(id, original) {
  const {_type, translations = [], ...fields} = original
  const previous = await client.getDocument(id)
  if (!previous) {
    if (id.startsWith('drafts.')) return
    await client.createIfNotExists({_id: id, ...original})
    return
  }
  if (previous._type !== _type) throw new Error(`Unexpected document type at ${id}`)

  const update = client.patch(id).ifRevisionId(previous._rev).setIfMissing(fields)
  const currentTranslations = previous.translations ?? []
  for (const translation of translations) {
    const position = currentTranslations.findIndex(({language}) => language === translation.language)
    if (position === -1) {
      update.setIfMissing({translations: []}).append('translations', [translation])
      continue
    }
    const prefix = `translations[_key==${JSON.stringify(currentTranslations[position]._key)}]`
    update.setIfMissing(Object.fromEntries(
      Object.entries(translation)
        .filter(([name]) => !name.startsWith('_'))
        .filter(([name]) => _type !== 'homePage' || !existingHeroFields.has(name))
        .map(([name, value]) => [`${prefix}.${name}`, value]),
    ))
  }
  await update.commit()
}

for (const record of records) {
  const document = resolveValues(record)
  if (isFixed(record)) {
    const id = siteDocuments[record._type].id
    await fillFixedDocument(id, document)
    if (existingIds.has(`drafts.${id}`)) await fillFixedDocument(`drafts.${id}`, document)
    savedIds.add(id)
    console.log(`Saved ${record._type}`)
    continue
  }

  const key = valueKey(record)
  const id = documentIds.get(key)
  if (id) {
    savedIds.add(id)
    continue
  }

  const {_id} = await client.create(document)
  documentIds.set(key, _id)
  savedIds.add(_id)
  console.log(`Created ${record._type} ${record.sourceKey}`)
}

const published = await client.withConfig({perspective: 'published'}).fetch(
  '*[_id in $ids]',
  {ids: [...savedIds]},
)
const expectedRoutes = records.filter((record) => ['project', 'service'].includes(record._type))
const references = new Set()
for (const record of published) {
  if (!['et', 'en'].every((language) => record.translations?.some((entry) => entry.language === language))) {
    throw new Error(`Missing Estonian or English content in Sanity: ${record._id}`)
  }
  visit(record, (value) => {
    if (value._type === 'reference') references.add(value._ref)
    if (value._type === 'editorialImage' && !value.asset?._ref) {
      throw new Error(`Missing image reference on ${record._id}`)
    }
  })
}
const found = await client.fetch('*[_id in $ids]._id', {ids: [...references]})
for (const record of expectedRoutes) {
  const saved = published.find(({_type, sourceKey}) => _type === record._type && sourceKey === record.sourceKey)
  if (!record.translations.every(({language, slug}) =>
    saved?.translations?.some((entry) => entry.language === language && entry.slug?.current === slug.current),
  )) {
    throw new Error(`Missing public route entry for ${record.sourceKey}`)
  }
}
const home = published.find(({_type}) => _type === 'homePage')
if (published.length !== records.length || found.length !== references.size ||
    home?.featuredProjects?.length !== 3 || home?.partners?.length !== 12) {
  throw new Error('Verification failed: compare documents, media references, and homepage selections.')
}

console.log(`Verified ${published.length} published records, ${expectedRoutes.length} existing slugs, and ${found.length} asset/content references.`)
