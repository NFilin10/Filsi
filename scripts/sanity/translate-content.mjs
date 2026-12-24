import {readFile, writeFile} from 'node:fs/promises'
import {approach, categoryTitles, companyHistory, equipment, images, projectCopies, purpose} from './pages.en.mjs'
import {services} from './services.en.mjs'

const sourcePath = process.argv[2] ?? '/tmp/filsi-bilingual/content.json'
const outPath = process.argv[3] ?? '/tmp/filsi-bilingual/bilingual.json'
const records = JSON.parse(await readFile(sourcePath, 'utf8'))
const titled = (original, heading, text) => ({...original, heading, text})
const locale = (original, fields) => ({_type: original._type, _key: 'en', language: 'en', ...fields})
const seo = (original, metaTitle, metaDescription) => ({
  ...original, metaTitle: `${metaTitle} | Filsi OÜ`, metaDescription,
})

function richText(source, paragraphs) {
  if (source.length !== paragraphs.length) throw new Error('Portable Text paragraph count changed.')
  return paragraphs.map((paragraph, index) => {
    const block = source[index]
    let linkIndex = 0
    const children = (typeof paragraph === 'string' ? [paragraph] : paragraph).map((part, span) => {
      const link = Array.isArray(part) ? block.markDefs[linkIndex++] : undefined
      return {_type: 'span', _key: `span-${span + 1}`, text: Array.isArray(part) ? part[0] : part, marks: link ? [link._key] : []}
    })
    if (linkIndex !== block.markDefs.length) throw new Error('Portable Text link count changed.')
    return {...block, children}
  })
}

for (const record of records) {
  const [et] = record.translations
  let en
  switch (record._type) {
    case 'projectCategory':
      en = {title: categoryTitles[et.title]}
      break
    case 'project': {
      const [slug, title, summary] = projectCopies[et.slug.current]
      en = {title, slug: {_type: 'slug', current: slug}, summary, workType: 'Electrical work', seo: seo(et.seo, title, summary)}
      break
    }
    case 'service': {
      const copy = services[et.slug.current]
      delete et.workHeading
      en = {
        title: copy.title,
        slug: {_type: 'slug', current: copy.slug},
        intro: copy.intro,
        cardTitle: copy.cardTitle ?? copy.title,
        cardSummary: copy.cardSummary,
        inquiryText: copy.inquiryText,
        workItems: et.workItems.map((item, index) => titled(item, ...copy.work[index])),
        expertise: {title: copy.expertise[0], body: richText(et.expertise.body, copy.expertise[1])},
        seo: seo(et.seo, copy.metaTitle, copy.intro),
      }
      break
    }
    case 'homePage':
      delete et.heroQuoteLabel
      delete et.heroServicesLabel
      delete et.projectsIntro.buttonText
      en = {
        heroTitle: 'We build',
        heroAccent: 'power infrastructure.',
        heroIntro: 'We build power networks, railway overhead lines and substations. Our team designs, installs and maintains electrical systems.',
        facts: et.facts.map((fact, index) => ({...fact, label: ['Registered since', 'Company location', 'Areas served'][index], value: index === 2 ? 'Estonia and abroad' : fact.value})),
        about: {
          ...titled(et.about, 'Over 25 years in electrical construction', 'Filsi began electrical work in 1997. Since then we have worked at factories, ports and on the railway. Most of our projects are in Estonia, and we also work abroad.'),
          eyebrow: 'About Filsi',
          highlights: [
            titled(et.about.highlights[0], 'From design to construction', 'When a project involves both design and construction, we can take on both.'),
            titled(et.about.highlights[1], 'Our own construction equipment', 'We use our own machines for excavation and cable routes.'),
          ],
        },
        servicesIntro: titled(et.servicesIntro, 'Electrical construction and maintenance', 'We carry out electrical work on infrastructure, industrial sites and in buildings. We can combine design, excavation and installation in one job when needed.'),
        projectsIntro: {...titled(et.projectsIntro, 'Major projects', 'Port and industrial sites in Tallinn and Harju County where Filsi has carried out electrical work.'), eyebrow: 'Selected work'},
        partnersHeading: 'Our partners',
        seo: seo(et.seo, 'Power networks and electrical construction in Estonia', 'Filsi builds power networks, railway overhead lines and substations. We design, build and maintain electrical installations in Estonia and abroad.'),
      }
      break
    case 'aboutPage':
      for (const machine of record.equipment) {
        const [title, description] = equipment[machine.model]
        machine.translations.push(locale(machine.translations[0], {title, description}))
      }
      en = {
        title: 'Electrical construction since 1997',
        intro: 'Filsi is an electrical construction company based in Tallinn. We design, build and maintain electrical installations in buildings, on industrial sites and on the railway.',
        timelineHeading: 'The Filsi story',
        timeline: et.timeline.map((chapter) => {
          const [heading, content] = companyHistory[chapter.anchor]
          return {...chapter, heading, body: richText(chapter.body, content)}
        }),
        approach: {heading: 'From design to installation', body: richText(et.approach.body, approach)},
        purpose: {heading: 'Safety and maintenance', body: richText(et.purpose.body, purpose)},
        companyFacts: {
          ...et.companyFacts,
          heading: 'Filsi at a glance',
          items: et.companyFacts.items.map((fact, index) => ({
            ...fact,
            label: ['Registered company name', 'Registration number', 'Founded', 'Entered in the Business Register', 'Address'][index],
            value: index === 2 ? '21 January 1992' : index === 3 ? '18 November 1997' : fact.value,
          })),
        },
        equipmentHeading: 'Our construction equipment',
        equipmentIntro: 'Our fleet includes excavators, loaders and other construction machinery in several sizes. For cable routes, we choose equipment based on the space available and what needs to be dug or moved. The gallery shows three examples from the fleet.',
        equipmentCredit: 'Photographs from Filsi’s equipment archive.',
        seo: seo(et.seo, 'About Filsi, electrical construction since 1997', 'Learn about Filsi’s history, our experience with railway and industrial projects, and how we design, build and maintain electrical installations.'),
      }
      break
    case 'servicesPage':
      en = {
        title: 'Electrical infrastructure construction and maintenance',
        intro: 'We build outdoor power networks, railway overhead lines and substations. We can combine design, excavation and installation in one job when needed.',
        mainHeading: 'Core services',
        additionalHeading: 'Other electrical and construction work',
        additionalIntro: 'You can order these services separately or as part of an electrical infrastructure project.',
        workflowHeading: 'How we work',
        workflow: [
          titled(et.workflow[0], 'Project brief', 'We review the site, existing drawings and scope of work.'),
          titled(et.workflow[1], 'Design', 'When needed, we prepare the electrical drawings and agree the order of work.'),
          titled(et.workflow[2], 'Construction and installation', 'We carry out the agreed groundworks and construction and install cables and equipment.'),
          titled(et.workflow[3], 'Testing and handover', 'We check the completed work and hand over the agreed documentation.'),
        ],
        seo: seo(et.seo, 'Electrical services and infrastructure construction', 'Filsi builds power networks, railway overhead lines and substations. We also provide electrical design, installation, maintenance and excavation.'),
      }
      break
    case 'projectsPage':
      en = {
        title: 'Completed projects',
        intro: 'A selection of sites in Tallinn and Harju County where Filsi has carried out electrical work.',
        catalogHeading: 'Project sites',
        mapHeading: 'Projects on the map',
        mapIntro: 'Select a marker to see a photo and details of the site.',
        seo: seo(et.seo, 'Completed electrical projects', 'Explore photographs and locations of Filsi’s electrical projects in Tallinn and Harju County, including Kakumäe Marina, Module Tech and Favor.'),
      }
      break
    case 'contactPage':
      delete et.formTitle
      delete et.formNotice
      delete et.inquiryBlock.buttonText
      en = {
        title: 'Get in touch',
        intro: 'For a quote, send us the site location and a description of the work. If you have a fixed deadline, include it in your enquiry.',
        inquiryBlock: {heading: 'Let’s talk about your project', text: 'Tell us where the site is, what work you need and when you would like to start.'},
        seo: seo(et.seo, 'Contact', `Call ${record.details.phone} or email ${record.details.email} for an electrical work quote. Address: ${record.details.address}.`),
      }
      break
    default:
      throw new Error(`Missing translation for ${record._type}`)
  }
  if (!en.title && !en.heroTitle) throw new Error(`Missing title for ${record._type}`)
  record.translations.push(locale(et, en))
}

await writeFile(outPath, JSON.stringify(records, (_key, value) => {
  if (!value?._assetPath || !value.alt?.et) return value
  const alt = images[value.alt.et] ?? (value._assetPath.startsWith('/media/partners/') ? value.alt.et : undefined)
  if (!alt) throw new Error(`Missing English alt text for ${value._assetPath}: ${value.alt.et}`)
  return {...value, alt: {...value.alt, en: alt}}
}, 2) + '\n')
console.log(`Prepared Estonian and English content for ${records.length} records: ${outPath}`)
