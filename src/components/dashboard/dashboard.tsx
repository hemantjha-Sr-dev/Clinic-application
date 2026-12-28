"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Siren, Stethoscope, Users } from "lucide-react";
import { focus, SearchInput } from "@/components/controls";
import { appointmentStore, byTime, checkIn, confirm, TODAY } from "@/components/appointments/store";
import { PageHeader, pageContent } from "@/components/page-shell";
import { callNext } from "@/components/queue/store";
import { formatTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { HourlyChart, StatusDonut } from "./charts";
import { doctorById } from "./data";
import { sumBy, useDoctors } from "./live";
import { Initials, Panel } from "./parts";

type Doctors = ReturnType<typeof useDoctors>;

function CardTitle({ icon: Icon, children, href, action }: { icon: typeof Users; children: React.ReactNode; href?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 sm:flex-nowrap xl:mb-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl shine text-hero-foreground">
        <Icon className="size-[18px]" />
      </span>
      <h2 className="min-w-0 flex-1 truncate font-semibold tracking-tight">{children}</h2>
      {action}
      {href && <Link href={href} className={cn("shrink-0 py-2 text-sm font-bold text-link", focus)}>See all</Link>}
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

function QueueTable({ doctors }: { doctors: Doctors }) {
  const [query, setQuery] = useState("");
  const rows = doctors.flatMap((d) =>
    [...(d.current ? [d.current] : []), ...d.waiting].map((e, position) => ({ ...e, doctor: d.name, position })),
  );
  const q = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.token) === q)
    // those with a doctor first, then emergencies, then whoever is closest to being called
    .sort((a, b) =>
      Number(b.status === "serving") - Number(a.status === "serving") ||
      Number(!!b.emergency) - Number(!!a.emergency) || a.position - b.position)
    .slice(0, 6);

  return (
    <Panel className="md:p-4 xl:flex xl:min-h-52 xl:flex-col">
      <CardTitle
        icon={Users} href="/queue"
        action={
          <SearchInput label="Search patient or token" value={query} onChange={setQuery} className="order-last w-full sm:order-none sm:w-64 md:h-9" />
        }
      >
        Today&apos;s queue
      </CardTitle>
      <div className="xl:min-h-0 xl:overflow-y-auto">
      {shown.length ? (
        <table className="w-full table-fixed border-separate border-spacing-y-1.5 xl:border-spacing-y-1 text-left text-sm">
          <thead className="text-[11px] tracking-wider text-muted-foreground uppercase">
            <tr>
              <th className="w-14 px-3 font-medium">Token</th>
              <th className="px-2 font-medium">Patient</th>
              <th className="hidden px-2 font-medium sm:table-cell">Reason</th>
              <th className="hidden px-2 font-medium sm:table-cell">Doctor</th>
              <th className="w-28 px-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={`${r.doctor}-${r.token}`} className="h-12 xl:h-10 bg-soft/40 transition-colors duration-150 *:truncate *:first:rounded-l-xl *:last:rounded-r-xl hover:bg-soft">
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
      ) : <p className="py-4 text-sm text-muted-foreground">{q ? "No one matches that search." : "The queue is empty."}</p>}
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
    <Panel className="md:p-4 xl:shrink-0">
      <CardTitle icon={CalendarDays} href="/appointments">Appointments</CardTitle>
      {open.length ? (
        <ul className="divide-y">
          {open.map((a) => (
            <li key={a.id} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 xl:py-1.5 short:nth-[n+3]:hidden transition-colors hover:bg-soft/50">
              <p className="w-16 shrink-0 text-xs font-bold">{formatTime(a.time)}</p>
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
    <Panel className="md:p-4">
      <CardTitle icon={Users}>Patient analytics</CardTitle>
      <div className="flex flex-col items-center gap-3">
        <div className="relative size-32 shrink-0 short:size-24">
          <StatusDonut statuses={statuses} />
          <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-xl leading-6 font-bold">
            {total}<span className="text-[11px] font-medium text-muted-foreground">total</span>
          </p>
        </div>
        <ul className="w-full text-sm">
          {statuses.map((s) => (
            <li key={s.label} className="flex items-center gap-2 py-1 short:py-0.5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.label}</span>
              <span className="font-bold">{s.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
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

  return (
    <div className={cn(pageContent, "max-w-[1360px] pb-28 md:pb-6 xl:h-[calc(100dvh-61px)] xl:gap-3 xl:overflow-hidden xl:py-3")}>
      <PageHeader title="Good morning!" />
      {/* phones show emergencies before the queue; wide screens put the queue in the middle */}
      <div className="grid animate-in grid-cols-1 items-start gap-4 xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)] xl:items-stretch xl:gap-3 duration-500 fade-in slide-in-from-bottom-2 lg:grid-cols-2 xl:grid-cols-[280px_minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-4 order-2 lg:order-1 lg:col-span-2 xl:order-2 xl:col-span-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2">
          <QueueTable doctors={doctors} />
          <Appointments />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-1 lg:order-2 xl:order-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0">
          <Emergencies doctors={doctors} />
          <Analytics doctors={doctors} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-3 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0">
          <NowServing doctors={doctors} />
          <Panel className="md:p-4">
            <h2 className="font-semibold tracking-tight">Patients per hour</h2>
            <div className="mt-3 h-40 xl:mt-1 xl:h-28">
              <HourlyChart />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
