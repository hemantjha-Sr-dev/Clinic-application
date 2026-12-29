# Clinic Queue

A queue and token management web app for clinics. Staff manage appointments and the day's queue, patients take a token and follow their turn, and the waiting room sees it on a TV screen.

> **Status:** the frontend is complete and runs on sample data. The backend is not built yet.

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

**Frontend (done)**

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, shadcn/ui, Base UI
- Recharts, Lucide icons, Zod
- PWA with a web app manifest and app icons

**Backend (planned)**

- Next.js (Route Handlers and Server Actions)
- PostgreSQL with Prisma
- NextAuth (Auth.js) with Google login

## Demo limits

- Queue and appointment data is saved in the browser's `localStorage`, so it is not shared between devices.
- Sign-in is a demo and protects nothing. Do not use a real password.
- Google login is not added yet.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose **Explore the demo**.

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
| `/c/demo-clinic` | Patient | Take a token |
| `/t/[token]` | Patient | Token status |
| `/tv/demo` | Waiting room | TV display |

## Roadmap

- [x] Frontend
- [ ] PostgreSQL database with Prisma
- [ ] NextAuth with Google login
- [ ] Shared live queue across devices
- [ ] Offline support with a service worker
- [ ] Deployment and live link
