import {access, mkdir, writeFile} from 'node:fs/promises'
import {join, resolve} from 'node:path'
import {JSDOM} from 'jsdom'

const origin = process.env.FILSI_MIGRATION_ORIGIN ?? 'http://127.0.0.1:3123'
const out = resolve(process.argv[2] ?? '/tmp/filsi-sanity-migration')
await mkdir(join(out, 'html'), {recursive: true})

const clean = (value) => value.replace(/\s+/gu, ' ').trim()
const list = (root, selector) => [...root.querySelectorAll(selector)]
const slug = (path) => path.split('/').filter(Boolean).at(-1)
const key = (prefix, index) => `${prefix}-${index + 1}`
const item = (fields, _key) => ({_type: 'object', _key, ...fields})
const locale = (name, fields) => ({_type: name, _key: 'et', language: 'et', ...fields})
const reference = (type, sourceKey, _key) => ({_type: 'reference', _source: [type, sourceKey], _key})
const doc = (_type, fields) => ({_type, ...fields})

function node(root, selector) {
  const found = root.querySelector(selector)
  if (!found) throw new Error(`Missing selector: ${selector}`)
  return found
}

function text(root, selector) {
  return clean(node(root, selector).textContent)
}

async function load(path) {
  const response = await fetch(new URL(path, origin), {
    headers: {'user-agent': 'Googlebot'},
    signal: AbortSignal.timeout(45000),
  })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  const html = await response.text()
  await writeFile(join(out, 'html', `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '_')}.html`), html)
  return new JSDOM(html).window.document
}

function photo(src, alt = '') {
  const url = new URL(src, origin)
  const asset = url.searchParams.get('url') ?? url.pathname
  if (!asset.startsWith('/media/')) throw new Error(`Unsupported image path: ${asset}`)
  return {_type: 'editorialImage', _assetPath: asset, ...(alt ? {alt: {et: alt}} : {})}
}

function image(root, selector = 'img') {
  const img = node(root, selector)
  return photo(img.getAttribute('src'), img.getAttribute('alt') ?? '')
}

function seo(page) {
  const meta = (selector) => page.querySelector(selector)?.getAttribute('content')
  const url = meta('meta[property="og:image"]')
  const fields = {
    metaTitle: text(page, 'title'),
    metaDescription: meta('meta[name="description"]'),
  }
  if (url) fields.socialImage = photo(url, meta('meta[property="og:image:alt"]'))
  return fields
}

function portableText(paragraphs) {
  return paragraphs.map((paragraph, index) => {
    const children = []
    const markDefs = []

    function visit(element, marks = []) {
      if (element.nodeType === 3) {
        const text = element.textContent.replace(/\s+/gu, ' ')
        if (text) children.push({_type: 'span', _key: key('span', children.length), text, marks})
        return
      }

      const href = element.nodeName === 'A' ? element.getAttribute('href') : null
      const linkKey = key('link', markDefs.length)
      if (href) markDefs.push({_type: 'link', _key: linkKey, href})
      for (const child of element.childNodes) visit(child, href ? [...marks, linkKey] : marks)
    }

    visit(paragraph)
    if (children.length) {
      children[0].text = children[0].text.trimStart()
      children.at(-1).text = children.at(-1).text.trimEnd()
    }
    return {_type: 'block', _key: key('p', index), style: 'normal', children, markDefs}
  })
}

function headings(root, heading = 'h2', body = 'p') {
  return {heading: text(root, heading), text: text(root, body)}
}

const [home, about, services, projects, contacts] = await Promise.all(
  ['/', '/meist', '/teenused', '/projektid', '/kontakt'].map(load),
)

const projectLinks = list(projects, '#objektid article > a[href^="/projektid/"]')
const projectPaths = projectLinks.map((element) => element.getAttribute('href'))
const mainCards = list(services, '#pohiteenused li > a[href^="/teenused/"]').map((card) => ({
  path: card.getAttribute('href'),
  title: text(card, 'h3'),
  summary: text(card, 'p'),
  image: image(card),
}))
const secondaryCards = list(services, 'section[aria-labelledby="additional-heading"] dt').map((entry) => ({
  path: node(entry, 'a').getAttribute('href'),
  title: text(entry, 'a'),
  summary: clean(entry.nextElementSibling.textContent),
}))
const serviceCards = [...mainCards, ...secondaryCards]
if (projectPaths.length !== 5 || mainCards.length !== 3 || serviceCards.length !== 8) {
  throw new Error('Content inventory changed. Review the project and service selectors before importing.')
}

const categories = new Map()
const projectDocuments = await Promise.all(projectPaths.map(async (path) => {
  const page = await load(path)
  const data = JSON.parse(text(page, 'main script[type="application/ld+json"]'))
  const {name: title, address, geo} = data.mainEntity
  const category = text(page, 'article .eyebrow')
  categories.set(category, doc('projectCategory', {
    sourceKey: category,
    translations: [locale('projectCategoryTranslation', {title: category})],
  }))
  return doc('project', {
    sourceKey: path,
    address,
    location: {_type: 'geopoint', lat: geo.latitude, lng: geo.longitude},
    category: reference('projectCategory', category),
    coverImage: image(page, 'main article img'),
    completionMonths: list(page, 'main article time').map((time) => time.getAttribute('datetime')),
    translations: [locale('projectTranslation', {
      title,
      slug: {_type: 'slug', current: slug(path)},
      summary: text(page, 'main article h1 + p'),
      workType: text(page, 'main article dl > div:last-child dd'),
      seo: seo(page),
    })],
  })
}))

const serviceDocuments = await Promise.all(serviceCards.map(async (card) => {
  const page = await load(card.path)
  const work = node(page, '#tood')
  const expertise = work.nextElementSibling
  const scene = node(page, '[data-animation]')
  const metadata = seo(page)
  return doc('service', {
    sourceKey: card.path,
    sceneKey: scene.getAttribute('data-animation'),
    cardImage: card.image ?? metadata.socialImage,
    scenePreview: image(scene),
    translations: [locale('serviceTranslation', {
      title: text(page, 'main h1'),
      slug: {_type: 'slug', current: slug(card.path)},
      intro: text(page, 'main h1 + p'),
      cardTitle: card.title,
      cardSummary: card.summary,
      workHeading: text(work, 'h2'),
      workItems: list(work, ':scope > div').map((entry, index) => item(headings(entry, 'h3'), key('work', index))),
      expertise: {title: text(expertise, 'h2'), body: portableText(list(expertise, 'p'))},
      inquiryText: text(page, '#kontakt p:not(.eyebrow)'),
      seo: metadata,
    })],
  })
}))

const homeTitle = node(home, '#hero-title')
const aboutSection = node(home, '#ettevottest')
const projectSection = node(home, '#projektid')
const homeDocuments = [
  doc('homePage', {
    heroPoster: image(home, '.hero-media img'),
    featuredProjects: list(home, '.project-tabs [role="tab"]').map((tab, index) =>
      reference('project', `/projektid/${tab.id.slice('project-tab-'.length)}`, key('featured', index)),
    ),
    partners: list(home, '#partners-track img').map((img, index) =>
      item({name: img.alt, logo: photo(img.src, img.alt)}, key('partner', index)),
    ),
    translations: [locale('homeTranslation', {
      heroTitle: clean(homeTitle.firstChild.textContent),
      heroAccent: clean(homeTitle.querySelector('span')?.textContent ?? ''),
      heroIntro: text(home, '.hero-lead'),
      heroQuoteLabel: text(home, '.hero-actions .button-primary'),
      heroServicesLabel: text(home, '.hero-actions .button-secondary'),
      facts: list(home, '.facts-bar dl > div').map((fact, index) =>
        item({label: text(fact, 'dt'), value: text(fact, 'dd')}, key('fact', index)),
      ),
      about: {
        ...headings(aboutSection, 'h2', '.about-copy p:not(.eyebrow)'),
        eyebrow: text(aboutSection, '.eyebrow'),
        highlights: list(aboutSection, '.about-highlights li').map((entry, index) =>
          item(headings(entry, 'h3'), key('highlight', index)),
        ),
      },
      servicesIntro: headings(node(home, '#teenused .section-intro'), 'h2', 'p:not(.eyebrow)'),
      projectsIntro: {
        ...headings(projectSection, 'h2', '.section-description'),
        eyebrow: text(projectSection, '.eyebrow'),
        buttonText: text(projectSection, 'a[href="/projektid"]'),
      },
      partnersHeading: text(home, '#partners-title'),
      seo: seo(home),
    })],
  }),
]

const equipment = node(about, '#tehnika')
const aboutTimeline = node(about, '#ajalugu')
const aboutStory = (id) => node(about, `section[aria-labelledby="${id}"]`)
const story = (section) => ({heading: text(section, 'h2'), body: portableText(list(section, 'p'))})
const additional = node(services, 'section[aria-labelledby="additional-heading"]')
const workflow = node(services, 'section[aria-labelledby="workflow-heading"]')
const map = node(projects, 'section[aria-labelledby="map-title"]')
const facts = node(about, 'aside[aria-labelledby="about-facts-title"]')
const registry = node(contacts, 'main a[href*="ariregister.rik.ee"]')
const contactAddress = node(contacts, 'main address')

const pageDocuments = [
  ...homeDocuments,
  doc('aboutPage', {
    heroImage: image(about, 'section[aria-labelledby="about-page-title"] img'),
    timelineImage: image(aboutTimeline),
    equipment: list(equipment, 'figure').map((figure, index) => item({
      model: text(figure, 'figcaption p:first-child'),
      image: image(figure),
      translations: [locale('equipmentTranslation', {
        title: text(figure, 'h3'),
        description: text(figure, 'figcaption p:last-child'),
      })],
    }, key('equipment', index))),
    translations: [locale('aboutTranslation', {
      title: text(about, 'main h1'),
      intro: text(about, 'main h1 + p'),
      timelineHeading: text(aboutTimeline, 'h2'),
      timeline: list(aboutTimeline, '[data-slot="timeline-entry"]').map((entry, index) => item({
        anchor: entry.parentElement.id,
        anchorAliases: list(entry.parentElement, 'span[id]').map((alias) => alias.id),
        heading: text(entry, 'h3'),
        body: portableText(list(entry, 'p')),
      }, key('chapter', index))),
      approach: story(aboutStory('about-work-title')),
      purpose: story(aboutStory('about-purpose-title')),
      companyFacts: {
        heading: text(facts, 'h2'),
        items: list(facts, 'dl > div').map((entry, index) =>
          item({label: text(entry, 'dt'), value: text(entry, 'dd')}, key('company-fact', index)),
        ),
        registryLink: node(facts, 'a').getAttribute('href'),
      },
      equipmentHeading: text(equipment, 'h2'),
      equipmentIntro: text(equipment, '.section-description'),
      equipmentCredit: text(equipment, 'ul + p'),
      seo: seo(about),
    })],
  }),
  doc('servicesPage', {
    coverImage: image(services, 'section[aria-labelledby="services-heading"] img'),
    mainServices: mainCards.map((card, index) => reference('service', card.path, key('main', index))),
    otherServices: secondaryCards.map((card, index) => reference('service', card.path, key('other', index))),
    translations: [locale('servicesPageTranslation', {
      title: text(services, 'main h1'),
      intro: text(services, 'main h1 + p'),
      mainHeading: text(services, '#catalog-heading'),
      additionalHeading: text(additional, 'h2'),
      additionalIntro: text(additional, 'p'),
      workflowHeading: text(workflow, 'h2'),
      workflow: list(workflow, 'ol li').map((entry, index) =>
        item(headings(entry, 'h3'), key('step', index)),
      ),
      seo: seo(services),
    })],
  }),
  doc('projectsPage', {
    translations: [locale('projectsPageTranslation', {
      title: text(projects, 'main h1'),
      intro: text(projects, 'main h1 + p'),
      catalogHeading: text(projects, '#catalog-title'),
      mapHeading: text(map, 'h2'),
      mapIntro: text(map, 'p'),
      seo: seo(projects),
    })],
  }),
  doc('contactPage', {
    details: {
      phone: text(contactAddress, 'a[href^="tel:"] strong'),
      email: text(contactAddress, 'a[href^="mailto:"] strong'),
      address: text(contactAddress, 'a:last-child strong'),
      registryCode: clean(registry.textContent).split(' ').at(-1),
      registryLink: registry.getAttribute('href'),
    },
    translations: [locale('contactPageTranslation', {
      title: text(contacts, 'main h1'),
      intro: text(contacts, 'main h1 + p'),
      formTitle: text(contacts, '#contact-form-title'),
      formNotice: portableText([node(contacts, '#contact-form-notice span')]),
      inquiryBlock: {
        ...headings(node(home, '#kontakt'), 'h2', 'p:not(.eyebrow)'),
        buttonText: text(home, '#kontakt .button'),
      },
      seo: seo(contacts),
    })],
  }),
]

const records = [...categories.values()].sort((a, b) => a.sourceKey.localeCompare(b.sourceKey, 'et'))
records.push(...projectDocuments, ...serviceDocuments, ...pageDocuments)
const assets = new Set()
JSON.stringify(records, (_key, value) => {
  if (value?._assetPath) assets.add(value._assetPath)
  return value
})
await Promise.all([...assets].map((path) => access(join(process.cwd(), 'public', path))))

if (homeDocuments[0].featuredProjects.length !== 3 || homeDocuments[0].partners.length !== 12) {
  throw new Error('Expected three featured projects and twelve partner logos.')
}
await writeFile(join(out, 'content.json'), JSON.stringify(records, null, 2) + '\n')
console.log(`Collected ${records.length} records, ${assets.size} distinct image paths, and ${5 + projectPaths.length + serviceCards.length} page snapshots.`)
console.log(join(out, 'content.json'))
