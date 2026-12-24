# Bilingual Filsi content

The Estonian source was the website at commit `1454f56`, including images
from `public/media`. The import covers 5 page documents, 8 services,
5 projects and 4 categories. It uploads 37 images and creates both Estonian
and English translations. The project and service documents share one image
set and hold an independent slug for each language.

The repeatable import uses these three steps from the repository root.
Point the extractor at the original Estonian site. The intermediate files are
kept in `/tmp/filsi-bilingual`.

```bash
FILSI_MIGRATION_ORIGIN=http://localhost:3000 node scripts/sanity/extract-content.mjs /tmp/filsi-bilingual
node scripts/sanity/translate-content.mjs
node --env-file=.env.local node_modules/.bin/sanity exec scripts/sanity/import-content.mjs --with-user-token
```

The last command checks the configured dataset and reports the import size.
Append `-- --apply` to it to write the records and images. It preserves
existing editorial fields on fixed pages and reuses previously uploaded images
and records.

Studio schemas live under `src/sanity/schemaTypes`. Regenerate the types after
changing a schema or query.

```bash
node --env-file=.env.local node_modules/.bin/sanity schemas extract --force
node --env-file=.env.local node_modules/.bin/sanity typegen generate
```

Edit page content and translations at `/studio`. The JSON dictionaries in
`src/messages` hold navigation, buttons, form messages, and accessibility
labels. Hero video and the 3D models are local application assets.

To add a project, choose its category, add a cover and location, then fill in
the desired translations, each with its own slug. Publishing makes the
address available through the dynamic routes. Add any earlier slug you want
to redirect in the language version’s previous-slugs field.
