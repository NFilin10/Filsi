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

## Content cache and publishing webhook

Next.js caches published Sanity queries under the `sanity-content` tag.
Language is part of each localized query's cache key. The site and sitemap
reuse the cache across requests. On a cache miss the server queries Sanity's
API directly so it gets the latest published content.

1. Generate a secret with `openssl rand -hex 32`. Set `SANITY_REVALIDATE_SECRET`
   in the hosting environment and deploy the app. For local testing, use
   `.env.local` and restart the server.
2. In [Sanity Manage](https://www.sanity.io/manage), open **Filsi → API → Webhooks**
   and create a webhook with these settings.

   | Field | Value |
   | --- | --- |
   | Name | `Filsi — refresh site content` |
   | URL | `https://YOUR-DEPLOYED-DOMAIN/api/revalidate/sanity` |
   | Dataset | `production` |
   | Events | Create, Update, Delete |
   | Filter | `_type in ["homePage", "aboutPage", "contactPage", "projectsPage", "servicesPage", "project", "projectCategory", "service"]` |
   | Projection | `{_id, _type}` |
   | HTTP method | `POST` |
   | Secret | Same value as `SANITY_REVALIDATE_SECRET` on the server |

   Leave draft and version events disabled. Use a public HTTPS URL that Sanity
   can reach. For Sanity delivery to a local server, use an HTTPS tunnel to that
   server with a separate test webhook secret.
3. Publish a content edit and check the webhook attempt in Sanity Manage. A
   successful delivery returns `200` with `{"revalidated":true}`. The next
   visit reads the updated content and caches it again. Refresh open tabs to
   load the update. An unsigned request returns `401` when the secret is set.

[Sanity webhook setup](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs)
