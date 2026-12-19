import CacheComponent from '@/components/cacheComponent'

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-slate-100">
      <div className="max-w-2xl w-full space-y-6">
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-lg">
          <h1 className="text-3xl font-bold text-white mb-2">AWS SAM Backend Frontend</h1>
          <p className="text-slate-400">
            Next.js 16 + Tailwind CSS frontend connected to the aws-sam-backend API.
          </p>
        </section>

        <CacheComponent />
      </div>
    </main>
  )
}
