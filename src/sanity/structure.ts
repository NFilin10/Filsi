import type {StructureResolver} from 'sanity/structure'
import {siteDocuments} from './site-documents'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Sisu')
    .items([
      ...Object.entries(siteDocuments).map(([type, {id, title}]) =>
        S.listItem().id(type).title(title).child(S.document().schemaType(type).documentId(id)),
      ),
      S.divider(),
      S.documentTypeListItem('service').title('Teenused'),
      S.documentTypeListItem('project').title('Projektid'),
      S.documentTypeListItem('projectCategory').title('Projektide kategooriad'),
    ])
