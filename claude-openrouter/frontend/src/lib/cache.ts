'use server'

import { cache } from 'react'

// Cached fetch wrapper using React's `cache` for request memoization.
// Within a single render pass, multiple calls with the same key execute only once.
export const fetchCached = cache(async (input: RequestInfo | URL, init?: RequestInit) => {
  const response = await fetch(input, {
    ...init,
    cache: 'no-store', // bypass browser HTTP cache; React `cache` handles dedup
  })
  if (!response.ok) {
    throw new Error(`Fetch failed: ${response.status} ${response.statusText}`)
  }
  return response.json()
})

// Example: cached backend API caller keyed by path
export const getApiJson = cache(async (path: string) => {
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
  return fetchCached(`${base}${path}`, {
    headers: { Accept: 'application/json' },
  })
})
