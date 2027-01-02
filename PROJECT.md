# Clinic Queue

One responsive web app (PWA) for clinic staff and patients.

## Stack
Next.js 16 App Router, TypeScript, Tailwind v4, shadcn/ui, PostgreSQL with Prisma 7,
NextAuth v5 (email/password, guest demo, Google), lucide-react, zod.

## Routes
| Route | Who | Purpose |
|---|---|---|
| /login | staff | Sign in, or continue as guest (shared demo clinic, refilled with fake data on each guest sign-in) |
| /dashboard | staff | Overview and stats |
| /appointments | staff | Book, confirm, check in (creates a token) |
| /queue | staff | Manage today's queue |
| /patients | staff | Patient records |
| /doctors | staff | Doctor list |
| /settings | staff | Clinic settings |
| /c/[clinic] | patient | Take a token |
| /t/[token] | patient | Live token status |
| /tv/[code] | waiting room | TV display (code is the clinic slug) |

## Layout
- src/app: routes, manifest.ts; staff pages are in app/(staff), whose layout loads the clinic's data
- src/components/ui: shadcn components
- src/server: db, data reads and server actions (all writes)
- src/auth.ts: NextAuth; prisma/schema.prisma: database

## Rules
- Every staff read and action is scoped to the signed-in user's clinic.
- Secrets stay server-only; never prefix them with NEXT_PUBLIC_. Env names are in .env.example.
- cacheComponents is on: wrap params, cookies and data reads in <Suspense>.
- Theme tokens live in globals.css: one light clinical teal theme (teal waiting/primary, green done, amber skipped/unconfirmed, red emergency); no hex in components.

## Commands
npm run dev | npm run build | npm run typecheck | npm run db:migrate | npm run db:deploy
