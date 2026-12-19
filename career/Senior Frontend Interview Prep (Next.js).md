# Senior Frontend Interview Prep (Next.js)

Dec 19, 2026 · @Subash Thatheuse

## Core JavaScript and TypeScript (assumed at senior level)

- **Event loop:** call stack, microtasks vs macrotasks, `Promise` vs `setTimeout` ordering
- **Closures, `this`, prototypes, scope**, hoisting, TDZ
- **Async patterns:** `Promise.all`, `allSettled`, `race`, `any`; cancellation with `AbortController`; debounce and throttle; retry with backoff
- **Immutability, pure functions, referential equality**, and why they matter for React memoization
- **TypeScript:** generics, utility types (`Partial`, `Pick`, `Omit`, `ReturnType`), discriminated unions, `satisfies`, type narrowing, `unknown` vs `any`, typing component props and polymorphic components, inferring types from Zod schemas
- **Modules:** ESM vs CJS, tree shaking, dynamic `import()`, side effects

## React in depth

- **Rendering model:** reconciliation, keys, the fiber tree, why re-renders happen, and when they don’t need to be avoided
- **Hooks in depth:** `useEffect` dependencies and cleanup, `useLayoutEffect`, `useMemo` and `useCallback` (when they actually help), `useRef`, `useReducer`, `useId`, `useSyncExternalStore`
- **Concurrent features:** `useTransition`, `useDeferredValue`, Suspense boundaries, streaming
- **React 19 features:** `use()`, Actions, `useActionState`, `useOptimistic`, `ref` as a prop (`forwardRef` is no longer needed)
- **Error boundaries** and error handling for async errors
- **Component patterns:** composition over inheritance, compound components, render props, headless UI, controlled vs uncontrolled components
- **Hydration:** causes of mismatch errors, Suspense strategies, `dynamic` with `ssr: false`
- **Common pitfalls:** stale closures, effects used for derived state, unnecessary effects, prop drilling vs context performance issues

## Next.js App Router

**Fundamentals**

- **File conventions:** `layout`, `page`, `loading`, `error`, `not-found`, `route.ts`, `template`, parallel routes (`@slot`), intercepting routes
- **Server Components vs Client Components:** the `"use client"` boundary, what can cross it (serializable props only), composition patterns that keep client bundles small
- **Rendering modes:** static, dynamic, ISR (`revalidate`), streaming, and PPR (partial prerendering) if your version supports it
- **Caching layers:** request memoization, data cache, router cache, full route cache. Know how these changed across versions and how to opt out or revalidate (`revalidatePath`, `revalidateTag`, `cache()`, `unstable_cache`, `fetch` cache options)
- **Data fetching:** fetch in server components, parallel vs sequential fetching, `Promise.all` in RSC, avoiding request waterfalls, preloading patterns
- **Server Actions:** form handling, progressive enhancement, validation, security (they are public endpoints, so always authorize them), calling them with `useActionState`
- **Route Handlers** and when to use them instead of server actions
- **Middleware / proxy:** what runs at the edge, use cases (auth redirects, A/B tests), limitations (no full Node APIs in some runtimes)
- **Metadata API:** `generateMetadata`, Open Graph, dynamic OG images
- **Built-in optimizations:** `next/image` (sizes, priority, layout shift prevention), `next/font` (self-hosting, no layout shift), `next/script` strategies
- **Runtime:** Node vs Edge, environment variables (`NEXT_PUBLIC_` exposure), `server-only` and `client-only` packages
- **Deployment:** Vercel vs self-hosted, standalone output, ISR cache handlers in multi-instance setups
- **Bundling:** Turbopack vs Webpack, bundle analyzer, `optimizePackageImports`

**Auth and sessions**

- Cookies (`httpOnly`, `secure`, `sameSite`), JWT vs session storage trade-offs
- Middleware is not a complete security boundary. Verify auth in each data access point and action.

## Performance and Core Web Vitals

- **LCP (≤ 2.5s):** what it measures; causes (large images, render-blocking CSS, slow TTFB); fixes (priority images, preloading, font display, server rendering, CDN)
- **INP (≤ 200ms):** replaced FID; causes (long tasks, heavy handlers); fixes (yielding to the main thread, `startTransition`, code splitting, web workers)
- **CLS (≤ 0.1):** reserve space for images, ads, and embeds; font swap behavior; avoid late-injected content
- **TTFB, FCP, TBT:** how they relate to the three main vitals
- **Measurement:** Lighthouse limits, field data (CrUX, `web-vitals` library, RUM), `PerformanceObserver`, Chrome DevTools performance panel
- **Loading strategies:** code splitting, lazy loading, prefetching (`<Link>` behavior), preconnect, `fetchpriority`
- **Bundle size:** tree shaking, avoiding heavy libraries, dynamic imports, checking duplicate dependencies
- **Caching:** `Cache-Control`, ETag, `stale-while-revalidate`, service workers
- **Rendering performance:** virtualization for long lists, avoiding layout thrashing, `requestAnimationFrame`, CSS containment

## Accessibility

- **WCAG 2.2 AA basics:** contrast ratios (4.5:1 text, 3:1 large text and UI), target sizes, focus visibility
- **Semantic HTML first:** use `<button>`, `<nav>`, `<main>`, `<label>` before reaching for ARIA. Know the first rule of ARIA.
- **Keyboard support:** tab order, focus management in modals and dialogs (focus trap, return focus), skip links, roving tabindex for widgets
- **Screen readers:** accessible names, live regions (`aria-live`), announcing route changes in Next.js (focus or title updates after client navigation)
- **Forms:** labels, `aria-describedby` for errors, `aria-invalid`, error summaries
- **Motion and preferences:** `prefers-reduced-motion`, `prefers-color-scheme`, zoom up to 200% without breaking layout
- **Testing:** axe (via `jest-axe` or `@axe-core/playwright`), eslint-plugin-jsx-a11y, manual keyboard and VoiceOver/NVDA testing

## Frontend System Design

Practice these out loud, covering requirements, components, data flow, scaling, and trade-offs.

- **Infinite feed:** pagination (cursor vs offset), virtualization, optimistic updates, caching
- **Autocomplete / search:** debouncing, request cancellation, caching, keyboard navigation, accessibility
- **Real-time dashboard or chat:** WebSockets vs SSE vs polling, reconnection, ordering, backpressure
- **Image upload with progress:** chunked and resumable uploads, presigned URLs, retries
- **Design system / component library:** tokens, theming, versioning, Storybook, API design, documenting props
- **E-commerce product page / checkout:** rendering strategy (SSR, ISR, edge), caching, personalization without hurting performance, A/B testing
- **Micro-frontends:** module federation, shared dependencies, routing, when not to use them
- **Rendering strategy:** CSR vs SSR vs SSG vs ISR vs streaming vs RSC. Be ready to justify each.
- **Multi-tenant or i18n app:** locale routing, content negotiation, translation loading
- **Offline-capable app:** service workers, IndexedDB, sync conflicts

**Framework for any system design question**

1. Clarify requirements (functional and non-functional: performance, scale, SEO, accessibility)
2. Define the data model and API contract
3. Decide the rendering and caching strategy
4. Break the UI into components and state ownership
5. Cover performance, error states, loading states, and observability
6. Call out trade-offs and what you would change at 10x scale

## State Management and Data

- **Server state vs client state:** TanStack Query or SWR for server state; Zustand or Context for client state. Know why the distinction matters.
- **Caching and invalidation:** stale-while-revalidate, optimistic updates with rollback
- **Forms:** React Hook Form, Zod validation, schema sharing between client and server
- **URL as state:** search params for filters, shareable state, history behavior
- **Global state pitfalls:** over-using Context, unnecessary re-renders, state that should be colocated

## Styling and UI Architecture

- **CSS fundamentals:** specificity, cascade, layers (`@layer`), container queries, `:has()`, logical properties
- **Approaches:** CSS Modules, Tailwind, CSS-in-JS and its runtime cost in the RSC world, design tokens
- **Responsive design:** fluid typography (`clamp()`), dark mode
- **Component libraries:** shadcn/ui, Radix, MUI; when to build vs buy

## Testing

- **Pyramid:** unit (Vitest or Jest), component (React Testing Library), integration, E2E (Playwright or Cypress)
- **RTL philosophy:** query by role, test behavior not implementation
- **Mocking:** MSW for network mocking; avoid over-mocking
- **Server Components and Server Actions:** a newer area that interviewers may ask about
- **Visual regression** (Chromatic, Percy) and **contract testing**
- **Flaky tests** and CI strategies

## Web Fundamentals and Browser Internals

- **Critical rendering path:** DOM, CSSOM, render tree, layout, paint, composite
- **Reflow vs repaint:** which CSS properties are compositor-only (`transform`, `opacity`)
- **HTTP:** HTTP/1.1 vs HTTP/2 vs HTTP/3, caching headers, CORS (preflight, credentials), cookies and SameSite
- **Security:** XSS (React escaping and `dangerouslySetInnerHTML`), CSRF, CSP, clickjacking, input sanitization, secrets in client bundles
- **Browser storage:** cookies, localStorage, sessionStorage, IndexedDB, Cache API, trade-offs
- **Service workers:** lifecycle, caching strategies (cache-first, network-first, stale-while-revalidate)
- **“What happens when you type a URL and press Enter”:** a classic question that tests breadth

## Tooling, DevOps and Collaboration

- **Build tools:** Vite, Turbopack, webpack basics; monorepos (Turborepo, Nx, pnpm workspaces)
- **Linting and formatting:** ESLint flat config, Prettier, pre-commit hooks (Husky, lint-staged)
- **CI/CD:** GitHub Actions basics, preview deployments, feature flags
- **Observability:** error tracking (Sentry), analytics, logging, source maps in production
- **Git workflows:** rebasing, conflict resolution, PR etiquette, writing good PR descriptions
- **Docker** basics for local environments

## Internationalization and SEO

- **i18n:** locale routing in Next.js, `hreflang`, RTL layouts, pluralization, date and number formatting with `Intl`
- **SEO:** SSR or SSG for crawlability, metadata, structured data (JSON-LD), sitemaps, canonical URLs, Core Web Vitals as ranking signals

## Senior Soft Skills and STAR Stories

- **Technical leadership:** how you raised code quality, mentored juniors, set standards, or led a migration
- **Decision-making:** how you evaluate trade-offs (build vs buy, library selection, rewrite vs refactor)
- **Cross-functional work:** working with designers, PMs, and backend teams; pushing back constructively
- **Incident handling:** a production bug you owned, how you debugged it, and what you changed afterward
- **Estimation and scoping:** breaking down ambiguous work, identifying risks early
- **Code review:** giving and receiving feedback; reviewing for correctness, readability, and performance

**Prepare 6–8 STAR stories** covering: a performance improvement with measurable results, a hard technical decision, a conflict you resolved, a failure and what you learned, mentoring or leadership, and an accessibility or quality improvement.

## Job-Switch Checklist

- [ ] **Resume:** quantified impact (for example, “reduced LCP from 4.1s to 1.8s, improving conversion 6%”), Next.js and React specifics, a clear stack section
- [ ] **Portfolio or GitHub:** one or two polished Next.js projects showing App Router, RSC, auth, testing, and deployment
- [ ] **Take-home assignments:** time-box them, include a README explaining decisions and trade-offs, write tests
- [ ] **Live coding:** practice building a modal, dropdown, accordion, and sortable, paginated data table, with keyboard support and accessibility from the start
- [ ] **DSA:** arrays, hashmaps, trees, and graph basics at medium level. Many frontend interviews still include a round.
- [ ] **Salary negotiation:** research market rates for your level and location, ask for total compensation, negotiate based on competing offers
- [ ] **Questions to ask interviewers:** how they handle rendering strategy, how they measure performance, team structure, on-call expectations

## Six-Week Study Plan

| Week | Focus |
| --- | --- |
| 1 | JS/TS depth, React internals, concurrent features |
| 2 | Next.js App Router, RSC, caching, server actions (build a small project) |
| 3 | Performance and Core Web Vitals (measure and optimize your project) |
| 4 | Accessibility audit of your project, plus testing (RTL, Playwright) |
| 5 | System design practice (2–3 problems per week, out loud) |
| 6 | Live coding, STAR stories, mock interviews, resume polish |

**Best practice:** build one realistic Next.js project during this period, such as a dashboard or e-commerce app, and apply each topic to it. Interviewers often ask follow-up questions about things you have actually built.
