import type {SchemaTypeDefinition} from 'sanity'
import {aboutPage} from './documents/about-page'
import {contactPage} from './documents/contact-page'
import {homePage} from './documents/home-page'
import {projectCategory} from './documents/project-category'
import {project} from './documents/project'
import {projectsPage} from './documents/projects-page'
import {service} from './documents/service'
import {servicesPage} from './documents/services-page'
import {editorialImage} from './objects/editorial-image'
import {seo} from './objects/seo'

export const schema: {types: SchemaTypeDefinition[]} = {
  types: [
    homePage, aboutPage, servicesPage, projectsPage, contactPage,
    service, project, projectCategory, editorialImage, seo,
  ],
}
