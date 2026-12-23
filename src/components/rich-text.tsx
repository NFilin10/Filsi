import {PortableText} from '@portabletext/react'
import type {InferValue} from 'next-sanity'
import type {ABOUT_QUERY_RESULT, CONTACT_QUERY_RESULT, SERVICES_QUERY_RESULT} from '@/sanity/sanity.types'

type RichTextValue = InferValue<ABOUT_QUERY_RESULT | CONTACT_QUERY_RESULT | SERVICES_QUERY_RESULT>

export function RichText({value}: {value?: RichTextValue | null}) {
  if (!value?.length) return null

  return (
    <PortableText
      value={value}
      components={{
        marks: {
          link: ({children, value}) => {
            const href = value?.href
            const allowed = typeof href === 'string' &&
              (/^(?:https?:\/\/|mailto:|tel:|#)/i.test(href) || /^\/(?![\/\\])/.test(href))
            return allowed ? <a href={href}>{children}</a> : <>{children}</>
          },
        },
      }}
    />
  )
}
