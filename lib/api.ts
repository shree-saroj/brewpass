// lib/api.ts
// IMPROVEMENT: Added typed response helpers and a standard error code pattern
import { NextResponse } from 'next/server'

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function err(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}

/**
 * Wraps an async route handler with a top-level try/catch so unhandled
 * exceptions always return a clean JSON error instead of a 500 HTML page.
 *
 * Usage:
 *   export const GET = withErrorHandler(async (req) => { ... })
 */
export function withErrorHandler<T extends unknown[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args)
    } catch (e) {
      console.error('[API Error]', e)
      return err('Internal server error', 500)
    }
  }
}