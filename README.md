## Kofi Finance UI

A Next.js 15 App Router app using Tailwind, TypeScript, and shadcn/ui for Kofi Finance on Aptos.

### Tech stack
- Next.js 15 (App Router), React 19
- Tailwind CSS, shadcn/ui (Radix primitives)
- TanStack Query, Recharts
- Aptos SDKs: `@aptos-labs/ts-sdk`, `@aptos-labs/wallet-adapter-react`

### Getting started
1) Install deps
```bash
pnpm i # or npm i / yarn / bun
```
2) Create `.env.local` from `.env.example`
3) Start dev server
```bash
pnpm dev
```

### Environment variables
See `.env.example` for all required variables and descriptions.

### Architecture overview
- App shell: `src/app/layout.tsx`
- Providers: `src/components/Providers.tsx` (QueryClient, Wallet, app contexts)
- Contexts: `src/context/*` (`UserDataContext`, `KofiDataContext`, `StakingContext`)
- API/Graph: `src/lib/*`
- UI: `src/components/*` and `src/components/ui/*`

### Performance practices
- Dynamic import heavy client components (charts, wallet, mobile menu)
- Limit `'use client'` surface to leaves; prefer server components for pages
- Optimized fonts via `next/font` (Inter with `display: 'swap'`)
- Next/Image and `OptimizedImage` component for LQIP and sizes

### Development scripts
```bash
pnpm dev         # run dev server
pnpm build       # production build
pnpm start       # start production server
pnpm lint        # run eslint
pnpm lint-fix    # fix eslint
pnpm format      # prettier format
```

### Contributing
- Use TypeScript strict mode
- Follow shadcn/ui conventions for components
- Prefer dynamic imports for optional/large features

### Security & headers
- Security headers are set in `next.config.ts` and middleware for CSP and policies. Restrict `connect-src` to necessary hosts when deploying.
