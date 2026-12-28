"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CalendarDays, Siren, Stethoscope, Users } from "lucide-react";
import { focus } from "@/components/controls";
import { appointmentStore, byTime, checkIn, confirm, TODAY } from "@/components/appointments/store";
import { PageHeader, pageContent } from "@/components/page-shell";
import { callNext } from "@/components/queue/store";
import { formatTime } from "@/lib/format";
import { userName } from "@/lib/session";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { HourlyChart, StatusDonut } from "./charts";
import { doctorById } from "./data";
import { sumBy, useDoctors } from "./live";
import { Initials, Panel } from "./parts";

type Doctors = ReturnType<typeof useDoctors>;

function CardTitle({ icon: Icon, children, href }: { icon: typeof Users; children: React.ReactNode; href?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 sm:flex-nowrap xl:mb-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl shine text-hero-foreground">
        <Icon className="size-[18px]" />
      </span>
      <h2 className="min-w-0 flex-1 truncate font-semibold tracking-tight">{children}</h2>
      {href && <Link href={href} className={cn("shrink-0 py-2 text-sm font-bold text-link", focus)}>See All</Link>}
    </div>
  );
}

function Emergencies({ doctors }: { doctors: Doctors }) {
  // waiting lists put emergencies first, so callNext calls each doctor's first one
  const list = doctors.flatMap((d) =>
    d.waiting.filter((e) => e.emergency).map((patient, i) => ({ doctor: d, patient, callable: i === 0 })),
  );

  return (
    <Panel className="md:p-4">
      <CardTitle icon={Siren}>Emergencies</CardTitle>
      {list.length ? (
        <ul className="flex flex-col gap-2">
          {list.map(({ doctor, patient, callable }) => (
            <li key={`${doctor.id}-${patient.token}`} className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 py-2 pr-2 pl-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{patient.name}</p>
                <p className="text-xs text-muted-foreground">{patient.note} · {doctor.name}</p>
              </div>
              {callable && (
                <button
                  type="button" onClick={() => callNext(doctor.id)} aria-label={`Call ${patient.name} now`}
                  className={cn("h-11 shrink-0 rounded-full bg-destructive px-3 text-xs font-bold text-destructive-foreground md:h-9", focus)}
                >
                  Call now
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">No emergencies waiting.</p>}
    </Panel>
  );
}

/** Today's three headline numbers, each a way into its page. */
function Summary({ doctors }: { doctors: Doctors }) {
  const today = useStore(appointmentStore).filter((a) => a.date === TODAY && a.status !== "cancelled");
  const waiting = sumBy(doctors, (d) => d.waiting.length);
  const patients = waiting + sumBy(doctors, (d) => d.done + d.skipped + (d.current ? 1 : 0));
  const rows = [
    { href: "/doctors", label: "Doctors", value: doctors.length, note: "on duty", icon: Stethoscope },
    { href: "/queue", label: "Patients", value: patients, note: `${waiting} waiting`, icon: Users },
    { href: "/appointments", label: "Appointments", value: today.length, note: `${today.filter((a) => a.status === "arrived").length} checked in`, icon: CalendarDays },
  ] as const;

  return (
    <Panel className="p-2 md:p-2">
      <ul className="flex flex-col gap-1.5">
        {rows.map(({ href, label, value, note, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className={cn("flex items-center gap-3 rounded-xl border bg-soft/30 px-3 py-2 transition-colors hover:border-mid hover:bg-soft short:py-1", focus)}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-soft text-primary">
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label}</span>
              <span className="shrink-0 text-right">
                <span className="block text-xl leading-6 font-bold">{value}</span>
                <span className="block text-[11px] leading-4 text-muted-foreground">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function QueueTable({ doctors }: { doctors: Doctors }) {
  const rows = doctors.flatMap((d) =>
    [...(d.current ? [d.current] : []), ...d.waiting].map((e, position) => ({ ...e, doctor: d.name, position })),
  );
  // those with a doctor first, then emergencies, then whoever is closest to being called
  rows.sort((a, b) =>
    Number(b.status === "serving") - Number(a.status === "serving") ||
    Number(!!b.emergency) - Number(!!a.emergency) || a.position - b.position);

  return (
    <Panel className="md:p-4 xl:flex xl:shrink-0 xl:flex-col">
      <CardTitle icon={Users} href="/queue">Today&apos;s queue</CardTitle>
      {/* 254px is the heading and four whole rows; scrolling stops on a row, so none is cut in half */}
      <div className="mt-5 xl:mt-3 max-h-[254px] snap-y snap-mandatory scroll-pt-11 overflow-y-auto rounded-xl border px-1.5">
      {rows.length ? (
        <table className="w-full table-fixed border-separate border-spacing-y-2 text-left text-sm">
          <thead className="sticky top-0 z-10 bg-card text-[11px] tracking-wider text-muted-foreground uppercase">
            <tr>
              <th className="h-9 w-14 px-3 font-medium">Token</th>
              <th className="px-2 font-medium">Patient</th>
              <th className="hidden px-2 font-medium sm:table-cell">Reason</th>
              <th className="hidden px-2 font-medium sm:table-cell">Doctor</th>
              <th className="w-28 px-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.doctor}-${r.token}`} className="h-11 *:snap-start bg-soft/40 transition-colors duration-150 *:truncate *:first:rounded-l-xl *:last:rounded-r-xl hover:bg-soft">
                <td className="px-2"><span className="inline-flex h-7 min-w-9 items-center justify-center rounded-lg border bg-card px-1.5 font-bold text-primary shadow-xs">{r.token}</span></td>
                <td className="px-2">
                  <span className="flex items-center gap-2">
                    <Initials name={r.name} className="hidden size-7 text-[11px] md:flex" />
                    <span className="truncate font-semibold">{r.name}</span>
                  </span>
                </td>
                <td className="hidden px-2 text-muted-foreground sm:table-cell">{r.note}</td>
                <td className="hidden px-2 sm:table-cell">{r.doctor}</td>
                <td className="px-1">
                  <span className={cn(
                    "inline-flex max-w-full items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap",
                    r.status === "serving" ? "bg-success-soft" : r.emergency ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
                  )}>
                    <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", r.status === "serving" ? "bg-success" : r.emergency ? "bg-destructive" : "bg-primary")} />
                    {r.status === "serving" ? "With doctor" : r.emergency ? "Emergency" : "Waiting"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="px-2 py-4 text-sm text-muted-foreground">The queue is empty.</p>}
      </div>
    </Panel>
  );
}

function Appointments() {
  const open = useStore(appointmentStore)
    .filter((a) => a.date === TODAY && (a.status === "pending" || a.status === "confirmed"))
    .sort(byTime)
    .slice(0, 4);
  return (
    <Panel className="min-w-0 md:p-4">
      <CardTitle icon={CalendarDays} href="/appointments">Appointments</CardTitle>
      {open.length ? (
        <ul className="divide-y">
          {open.map((a) => (
            <li key={a.id} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 xl:py-1.5 short:nth-[n+3]:hidden transition-colors hover:bg-soft/50">
              <p className="w-16 shrink-0 text-xs font-bold">{formatTime(a.time)}</p>
              <Initials name={a.name} className="size-8 text-[11px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{a.name}</p>
                <p className="truncate text-xs text-muted-foreground">{doctorById(a.doctorId)?.name}</p>
              </div>
              <button
                type="button" onClick={() => (a.status === "pending" ? confirm(a.id) : checkIn(a))}
                aria-label={`${a.status === "pending" ? "Confirm" : "Check in"} ${a.name}`}
                className={cn(
                  "h-11 shrink-0 rounded-full px-3 text-xs font-bold md:h-8",
                  a.status === "pending" ? "bg-warning-soft text-warning-foreground" : "bg-soft text-primary",
                  focus,
                )}
              >
                {a.status === "pending" ? "Confirm" : "Check in"}
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">No appointments left to check in.</p>}
    </Panel>
  );
}

function Analytics({ doctors }: { doctors: Doctors }) {
  const statuses = [
    { label: "Waiting", count: sumBy(doctors, (d) => d.waiting.length), color: "var(--mid)" },
    { label: "With doctor", count: sumBy(doctors, (d) => (d.serving === undefined ? 0 : 1)), color: "var(--primary)" },
    { label: "Done", count: sumBy(doctors, (d) => d.done), color: "var(--hero-to)" },
    { label: "Skipped", count: sumBy(doctors, (d) => d.skipped), color: "var(--warning)" },
  ];
  const total = statuses.reduce((n, s) => n + s.count, 0);

  return (
    <Panel className="flex min-w-0 flex-col md:p-4">
      <CardTitle icon={Users}>Patient analytics</CardTitle>
      <div className="flex flex-1 items-center gap-4">
        <div className="relative size-28 shrink-0 2xl:size-40">
          <StatusDonut statuses={statuses} />
          <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-xl leading-6 font-bold">
            {total}<span className="text-[11px] font-medium text-muted-foreground">total</span>
          </p>
        </div>
        <ul className="min-w-0 flex-1 text-sm">
          {statuses.map((s) => (
            <li key={s.label} className="flex items-center gap-2 py-1 short:py-0.5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.label}</span>
              <span className="font-bold">{s.count}</span>
              <span className="w-9 shrink-0 text-right text-xs text-muted-foreground">{total ? Math.round((s.count / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

/** How much of today's list has been seen. */
function ClinicStatus({ doctors }: { doctors: Doctors }) {
  const seen = sumBy(doctors, (d) => d.done);
  const total = seen + sumBy(doctors, (d) => d.skipped + d.waiting.length + (d.current ? 1 : 0));
  const percent = total ? Math.round((seen / total) * 100) : 0;

  return (
    <section aria-label="Clinic status" className="shine flex items-center gap-3 rounded-card p-4 text-hero-foreground">
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold tracking-tight">Clinic status</h2>
        <p className="mt-1 text-xs">{seen} of {total} patients seen today</p>
      </div>
      <div className="relative size-20 shrink-0">
        <svg viewBox="0 0 36 36" aria-hidden className="size-full -rotate-90 fill-none stroke-hero-foreground stroke-[3.5]">
          <circle cx="18" cy="18" r="15" className="opacity-25" />
          <circle cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${percent} 100`} strokeLinecap="round" />
        </svg>
        <p className="absolute inset-0 flex items-center justify-center text-base font-bold">{percent}%</p>
      </div>
    </section>
  );
}

function NowServing({ doctors }: { doctors: Doctors }) {
  return (
    <Panel className="md:p-4">
      <CardTitle icon={Stethoscope} href="/doctors">Now serving</CardTitle>
      <ul className="flex flex-col gap-2">
        {doctors.map((d) => (
          <li key={d.id} className="rounded-xl border xl:p-2.5 bg-linear-to-b from-card to-soft/35 p-3 transition-all duration-200 hover:border-mid hover:shadow-md">
            <div className="flex items-center gap-3">
              <Initials name={d.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{d.name}</p>
                <p className="truncate text-xs text-muted-foreground">{d.room} · {d.waiting.length} waiting</p>
              </div>
              <p className="text-2xl font-bold text-primary"><span className="sr-only">Token </span>{d.serving ?? "–"}</p>
            </div>
            <button
              type="button" onClick={() => callNext(d.id)} disabled={d.serving === undefined && !d.waiting.length}
              aria-label={`Call next for ${d.name}`}
              className={cn("mt-2 h-11 w-full xl:mt-1.5 xl:h-7 rounded-full border border-primary/25 bg-card text-xs font-semibold text-primary transition-all duration-200 hover:border-transparent hover:bg-primary hover:text-primary-foreground active:scale-[0.98] disabled:opacity-50 md:h-8", focus)}
            >
              Call next
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function Dashboard() {
  const doctors = useDoctors();
  // read in the browser only: the server does not know who signed in
  const name = useSyncExternalStore(() => () => {}, userName, () => "");

  return (
    <div className={cn(pageContent, "pb-28 md:pb-6 xl:h-[calc(100dvh-76px)] xl:gap-3 xl:overflow-hidden xl:pt-1 xl:pb-4")}>
      {/* phones show emergencies before the queue; wide screens put the greeting and queue in the middle, with the side columns reaching the top */}
      <div className="grid animate-in grid-cols-1 items-start gap-4 xl:min-h-0 xl:flex-1 xl:grid-rows-[auto_minmax(0,1fr)] xl:items-stretch xl:gap-3 duration-500 fade-in slide-in-from-bottom-2 lg:grid-cols-2 xl:grid-cols-[280px_minmax(0,1fr)_280px] 2xl:grid-cols-[340px_minmax(0,1fr)_340px]">
        <div className="min-w-0 lg:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:mb-1">
          <PageHeader title={name ? `Good Morning, ${name}!` : "Good Morning!"} subtitle="Here's Your Hospital Overview Today" />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-2 lg:order-1 lg:col-span-2 xl:order-none xl:col-span-1 xl:col-start-2 xl:row-start-2 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2">
          <QueueTable doctors={doctors} />
          <div className="grid gap-4 md:grid-cols-2 xl:grow xl:gap-3">
            <Appointments />
            <Analytics doctors={doctors} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-1 lg:order-2 xl:order-none xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0 xl:*:nth-2:grow">
          <Summary doctors={doctors} />
          <Emergencies doctors={doctors} />
          <ClinicStatus doctors={doctors} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-3 xl:order-none xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0 xl:*:last:grow">
          <NowServing doctors={doctors} />
          <Panel className="flex flex-col md:p-4">
            <h2 className="font-semibold tracking-tight">Patients per hour</h2>
            <div className="mt-3 h-40 xl:mt-1 xl:h-auto xl:min-h-28 xl:flex-1">
              <HourlyChart />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
