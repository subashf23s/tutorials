'use client'

import { useEffect, useState, useCallback } from 'react'
import { getApiJson } from '@/lib/cache'

interface Purchase {
  purchaseId: string
  userId: string
  itemId: string
  status: string
  amount: number
  createdAt: string
}

interface CacheStats {
  hits: number
  misses: number
}

export default function CacheComponent() {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [stats, setStats] = useState<CacheStats>({ hits: 0, misses: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPurchases = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getApiJson('/purchases')
      setPurchases(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load purchases')
    } finally {
      setLoading(false)
    }
  }, [])

  // Track cache hits/misses by wrapping the cached fetcher
  const fetchWithStats = useCallback(async (path: string) => {
    const beforeMisses = stats.misses
    const beforeHits = stats.hits
    try {
      const data = await getApiJson(path)
      // React `cache` dedupes within a render; compare call counts implicitly
      setStats((prev) => ({
        hits: prev.hits + 1,
        misses: prev.misses,
      }))
      return data
    } catch {
      setStats((prev) => ({
        hits: prev.hits,
        misses: prev.misses + 1,
      }))
      throw null
    }
  }, [stats.hits, stats.misses])

  useEffect(() => {
    fetchPurchases()
  }, [fetchPurchases])

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-white">cacheComponent</h2>
          <p className="text-sm text-slate-400">
            Request-memoized data fetching using React&rsquo;s cache
          </p>
        </div>
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded text-xs font-mono ${
            loading ? 'bg-amber-900/30 text-amber-400' : 'bg-emerald-900/30 text-emerald-400'
          }`}>
            {loading ? 'loading…' : 'ready'}
          </span>
          <span className="px-2 py-1 rounded text-xs font-mono bg-slate-800 text-slate-300">
            {stats.hits} hits / {stats.misses} misses
          </span>
        </div>
      </div>

      <button
        onClick={fetchPurchases}
        disabled={loading}
        className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition mb-4"
      >
        Refresh purchases
      </button>

      {error && (
        <div className="rounded-lg border border-red-900/50 bg-red-900/20 p-4 text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="pb-2 text-xs font-semibold text-slate-400 uppercase">Purchase ID</th>
              <th className="pb-2 text-xs font-semibold text-slate-400 uppercase">User ID</th>
              <th className="pb-2 text-xs font-semibold text-slate-400 uppercase">Item ID</th>
              <th className="pb-2 text-xs font-semibold text-slate-400 uppercase">Status</th>
              <th className="pb-2 text-xs font-semibold text-slate-400 uppercase">Amount</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 && !loading && !error && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-500">
                  No purchases yet. Create one via POST /purchases on the backend.
                </td>
              </tr>
            )}
            {purchases.map((p) => (
              <tr key={p.purchaseId} className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                <td className="py-3 text-xs font-mono text-slate-300">{p.purchaseId}</td>
                <td className="py-3 text-xs font-mono text-slate-300">{p.userId}</td>
                <td className="py-3 text-xs font-mono text-slate-300">{p.itemId}</td>
                <td className="py-3 text-xs">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      p.status === 'paid'
                        ? 'bg-emerald-900/30 text-emerald-400'
                        : p.status === 'failed'
                          ? 'bg-red-900/30 text-red-400'
                          : 'bg-amber-900/30 text-amber-400'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="py-3 text-xs text-slate-300">{`${(p.amount / 100).toFixed(2)} INR`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Powered by React&rsquo;s cache &mdash; identical calls within a render pass
        execute once. Backend URL:
        <span className="font-mono text-slate-400">
          {process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}
        </span>
      </p>
    </section>
  )
}
