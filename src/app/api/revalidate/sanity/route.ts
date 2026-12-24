import {revalidateTag} from 'next/cache'
import type {NextRequest} from 'next/server'
import {parseBody} from 'next-sanity/webhook'
import {SANITY_CONTENT_TAG} from '@/sanity/lib/fetch'

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim()
  if (!secret) {
    return Response.json({error: 'Webhook is not configured'}, {status: 503})
  }

  try {
    const {body, isValidSignature} = await parseBody(request, secret)
    if (isValidSignature !== true) {
      return Response.json({error: 'Invalid signature'}, {status: 401})
    }
    if (!body) {
      return Response.json({error: 'Missing payload'}, {status: 400})
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    return Response.json({error: 'Invalid JSON'}, {status: 400})
  }

  revalidateTag(SANITY_CONTENT_TAG, {expire: 0})
  return Response.json({revalidated: true})
}
