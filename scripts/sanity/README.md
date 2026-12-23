# Filsi Sanity content import

The source is the current Estonian Next.js site and its local files in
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
Start the site locally, then point the extractor at it:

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

This import populates Studio. Switching the remaining public routes to the
Sanity queries is a separate step, using the existing Estonian URLs.
