# Clinic Queue

A queue and token management web app for clinics. Staff manage appointments and the day's queue, patients take a token and follow their turn, and the waiting room sees it on a TV screen.

> **Status:** frontend and backend are built. Not deployed yet.

## Features

- **Dashboard**: today's queue, emergencies, appointments and patient numbers
- **Appointments**: book, confirm, reschedule, cancel and check in
- **Queue**: add tokens, call the next patient, recall, skip and mark urgent
- **Patients and doctors**: records, rooms and waiting lists
- **Patient screens**: take a token and follow its status
- **TV display**: token numbers only, in English or Hindi
- **Responsive**: works on desktop, tablet and phone
- **PWA**: can be installed on a phone or desktop like an app (offline support is not added yet)

## Tech stack

**Frontend**

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, shadcn/ui, Base UI
- Recharts, Lucide icons, Zod
- PWA with a web app manifest and app icons

**Backend**

- Next.js (Route Handlers and Server Actions)
- PostgreSQL with Prisma
- NextAuth (Auth.js) with Google login

## Getting started

You need Node.js and a PostgreSQL database.

```bash
npm install
cp .env.example .env    # then fill in the values
npm run db:migrate      # creates the tables
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, then add a doctor.

Google sign-in needs an OAuth client with the redirect URI `http://localhost:3000/api/auth/callback/google`.

## Pages

| Route | For | Purpose |
|---|---|---|
| `/login` | Staff | Sign in |
| `/dashboard` | Staff | Overview |
| `/appointments` | Staff | Bookings and check-in |
| `/queue` | Staff | Today's queue |
| `/patients` | Staff | Patient records |
| `/doctors` | Staff | Doctor list |
| `/settings` | Staff | Clinic settings |
| `/c/[clinic]` | Patient | Take a token |
| `/t/[token]` | Patient | Token status |
| `/tv/[clinic]` | Waiting room | TV display |

## Roadmap

- [x] Frontend
- [x] PostgreSQL database with Prisma
- [x] NextAuth with Google login
- [x] Shared live queue across devices
- [ ] Offline support with a service worker
- [ ] Forgot password
- [ ] Login rate limiting
- [ ] Deployment and live link
