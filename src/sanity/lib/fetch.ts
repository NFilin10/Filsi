import type {QueryParams} from 'next-sanity'
import {client} from './client'

export const SANITY_CONTENT_TAG = 'sanity-content'

export function fetchSanity<const Query extends string>(query: Query, params: QueryParams = {}) {
  return client.fetch(query, params, {
    cache: 'force-cache',
    next: {tags: [SANITY_CONTENT_TAG]},
  })
}
