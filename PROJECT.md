# Clinic Queue

One responsive web app (PWA) for clinic staff and patients.

## Stack
Next.js 16 App Router, TypeScript, Tailwind v4, shadcn/ui, Supabase (@supabase/ssr),
lucide-react, zod.

## Routes
| Route | Who | Purpose |
|---|---|---|
| /login | staff | Sign in |
| /dashboard | staff | Overview and stats |
| /appointments | staff | Book, confirm, check in (creates a token) |
| /queue | staff | Manage today's queue |
| /patients | staff | Patient records |
| /doctors | staff | Doctor list |
| /settings | staff | Clinic settings |
| /c/[clinic] | patient | Take a token |
| /t/[token] | patient | Live token status |
| /tv/[code] | waiting room | TV display |

## Layout
- src/app: routes, manifest.ts
- src/components/ui: shadcn components
- src/lib/supabase: client.ts (browser), server.ts (server)

## Rules
- Secret key (SUPABASE_SECRET_KEY) is server-only; never prefix it with NEXT_PUBLIC_.
- cacheComponents is on: wrap params, cookies and data reads in <Suspense>.

## Status
All routes have UI with sample data (src/components). Queue and appointments are saved in localStorage (one browser only).
Sign-up and sign-in are a localStorage demo (src/lib/session.ts), not real auth. Theme tokens live in globals.css: clinical teal in light (default) and dark (teal waiting/primary, green done, amber skipped/unconfirmed, red emergency); no hex in components.

## Commands
npm run dev | npm run build | npm run typecheck
