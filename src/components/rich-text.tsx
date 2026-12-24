import {PortableText} from '@portabletext/react'
import type {InferValue} from 'next-sanity'
import type {ABOUT_QUERY_RESULT, SERVICES_QUERY_RESULT} from '@/sanity/sanity.types'

type RichTextValue = InferValue<ABOUT_QUERY_RESULT | SERVICES_QUERY_RESULT>

export function RichText({value, internalLinksOnly}: {value?: RichTextValue | null; internalLinksOnly?: boolean}) {
  if (!value?.length) return null

  return (
    <PortableText
      value={value}
      components={{
        marks: {
          link: ({children, value}) => {
            const href = value?.href
            if (typeof href !== 'string') return <>{children}</>

            const internal = href.startsWith('#') || /^\/(?![\/\\])/.test(href)
            if (internalLinksOnly) return internal ? <a href={href}>{children}</a> : null

            const allowed = /^(?:https?:\/\/|mailto:|tel:|#)/i.test(href) || /^\/(?![\/\\])/.test(href)
            const registryEntry = /^https?:\/\/ariregister\.rik\.ee\/(?:[a-z]{3}\/)?company\//i.test(href)
            return allowed && !registryEntry ? <a href={href}>{children}</a> : <>{children}</>
          },
        },
      }}
    />
  )
}
