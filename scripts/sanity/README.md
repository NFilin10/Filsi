# Filsi Sanity content import

The source is the pre-migration Estonian Next.js site and its local files in
`public/media`. The extractor saves the HTML of all 18 affected routes and
the transformed content under `/tmp/filsi-sanity-migration` by default.

| Sanity content | Imported records |
| --- | ---: |
| Home, About, Services, Projects, Contact | 5 |
| Project detail pages | 5 |
| Service detail pages | 8 |
| Project categories | 4 |

Photos, logos, posters, and static previews are uploaded as image assets.
Projects retain their source URLs, dates, and coordinates. Timeline and company
copy with links is converted to Portable Text. The home page references three
projects and the services catalog references its eight services. The existing
Estonian hero text is preserved. Videos, 3D models, and UI behavior stay in
Next.js.

Run from the repository root with Node.js 24 and the configured Sanity CLI.
For a new snapshot, start the original website at commit `b8eb618` and point
the extractor at it. If the snapshot is still present, run the second command
directly.

```bash
FILSI_MIGRATION_ORIGIN=http://127.0.0.1:3000 node scripts/sanity/extract-content.mjs
node --env-file=.env.local node_modules/.bin/sanity exec scripts/sanity/import-content.mjs --with-user-token
```

The second command is a dry run. Add `-- --apply` after `--with-user-token`
to write to the dataset set in `.env.local`. The script reuses image contents
already in Sanity and fills missing fields on singleton pages. Existing projects,
services, and categories with imported source keys keep their edited content
on subsequent runs. After importing, the script verifies the published record
count, the slugs, references, and the homepage project and partner selections.

The public pages now use the published Sanity records. After changing a schema
or GROQ query, regenerate the types with:

```bash
node --env-file=.env.local node_modules/.bin/sanity schemas extract --force
node --env-file=.env.local node_modules/.bin/sanity typegen generate
```
