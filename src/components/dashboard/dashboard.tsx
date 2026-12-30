"use client";

import Link from "next/link";
import { Activity, ChartLine, CalendarDays, Siren, Stethoscope, Users } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus } from "@/components/controls";
import { PageHeader, pageContent } from "@/components/page-shell";
import { Toast } from "@/components/toast";
import { useAction } from "@/components/use-action";
import { formatTime } from "@/lib/format";
import { byTime, isOpen, sumBy } from "@/lib/queue";
import type { Appointment, Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { callNext, checkIn, setAppointment } from "@/server/actions";
import { StatusDonut } from "./charts";
import { HourlyChart } from "./hourly-chart";
import { MobileDashboard } from "./mobile";
import { SeenGauge } from "./seen-gauge";
import { Initials, Panel } from "./parts";

type Doctors = Doctor[];
type Run = ReturnType<typeof useAction>["run"];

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

function Emergencies({ doctors, run, busy }: { doctors: Doctors; run: Run; busy: boolean }) {
  // waiting lists put emergencies first, so callNext calls each doctor's first one
  const list = doctors.flatMap((d) =>
    d.waiting.filter((e) => e.emergency).map((patient, i) => ({ doctor: d, patient, callable: i === 0 })),
  );

  return (
    <Panel className="flex flex-col md:p-4 xl:min-h-0 xl:flex-1">
      <CardTitle icon={Siren} href="/queue">Emergencies</CardTitle>
      {list.length ? (
        <ul className="flex flex-col gap-2 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
          {list.map(({ doctor, patient, callable }) => (
            <li key={patient.id} className="flex max-h-16 flex-1 items-center gap-2 rounded-xl bg-destructive/5 py-1 pr-2 pl-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{patient.name}</p>
                <p className="truncate text-xs text-muted-foreground">{patient.note} · {doctor.name}</p>
              </div>
              {callable && (
                <button
                  type="button" disabled={busy} onClick={() => run(() => callNext(doctor.id))} aria-label={`Call ${patient.name} now`}
                  className={cn("h-11 shrink-0 rounded-full bg-destructive px-3 text-xs font-bold text-destructive-foreground md:h-7", focus)}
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
  const { appointments, today: date } = useClinic();
  const today = appointments.filter((a) => a.date === date && a.status !== "cancelled");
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
            <Link href={href} className={cn("flex items-center gap-3 rounded-xl border bg-soft/30 px-3 py-1.5 transition-colors hover:border-mid hover:bg-soft short:py-1", focus)}>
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
      {/* 15.875rem is the heading and four whole rows; scrolling stops on a row, so none is cut in half */}
      <div className="mt-5 xl:mt-3 max-h-[15.875rem] snap-y snap-mandatory scroll-pt-11 overflow-y-auto rounded-xl border px-1.5">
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
              <tr key={r.id} className="h-11 *:snap-start bg-soft/40 transition-colors duration-150 *:truncate *:first:rounded-l-xl *:last:rounded-r-xl hover:bg-soft">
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

function Appointments({ doctors, run, busy }: { doctors: Doctors; run: Run; busy: boolean }) {
  const { appointments, today } = useClinic();
  const act = (a: Appointment) => run(
    () => (a.status === "pending" ? setAppointment(a.id, "confirmed") : checkIn(a.id)),
    a.status === "pending" ? "Appointment confirmed" : `${a.name} checked in`,
  );
  const open = appointments
    .filter((a) => a.date === today && isOpen(a))
    .sort(byTime)
    .slice(0, 4);
  return (
    <Panel className="flex min-w-0 flex-col md:p-4">
      <CardTitle icon={CalendarDays} href="/appointments">Appointments</CardTitle>
      {open.length ? (
        <ul className="flex flex-1 flex-col gap-2">
          {open.map((a) => (
            <li key={a.id} className="flex max-h-16 min-h-11 flex-1 items-center gap-2.5 rounded-xl bg-soft/40 px-3 py-1 transition-colors hover:bg-soft">
              <p className="w-16 shrink-0 text-xs font-bold">{formatTime(a.time)}</p>
              <Initials name={a.name} className="size-8 text-[11px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{a.name}</p>
                <p className="truncate text-xs text-muted-foreground">{doctors.find((d) => d.id === a.doctorId)?.name}</p>
              </div>
              <button
                type="button" disabled={busy} onClick={() => act(a)}
                aria-label={`${a.status === "pending" ? "Confirm" : "Check in"} ${a.name}`}
                className={cn(
                  "h-11 w-20 shrink-0 rounded-full text-xs font-bold md:h-7",
                  a.status === "pending" ? "bg-warning-soft text-warning-foreground" : "bg-card text-primary shadow-xs",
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
      <CardTitle icon={Users} href="/patients">Patient analytics</CardTitle>
      <div className="flex min-h-0 flex-1 items-center justify-center py-1">
        <div className="relative size-28 shrink-0">
          <StatusDonut statuses={statuses} />
          <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-xl leading-6 font-bold">
            {total}<span className="text-[11px] font-medium text-muted-foreground">total</span>
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {statuses.map((s) => (
          <li key={s.label} className="rounded-xl bg-soft/40 px-3 py-1.5">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="truncate">{s.label}</span>
            </p>
            <p className="flex items-baseline justify-between gap-1">
              <span className="text-lg leading-6 font-bold">{s.count}</span>
              <span className="text-[11px] text-muted-foreground">{total ? Math.round((s.count / total) * 100) : 0}%</span>
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** How much of today's list has been seen. */
function ClinicStatus({ doctors }: { doctors: Doctors }) {
  const seen = sumBy(doctors, (d) => d.done);
  const waiting = sumBy(doctors, (d) => d.waiting.length);
  const skipped = sumBy(doctors, (d) => d.skipped);
  const total = seen + waiting + skipped + sumBy(doctors, (d) => (d.current ? 1 : 0));

  return (
    <Panel className="flex flex-col md:p-4">
      <CardTitle icon={Activity} href="/queue">Clinic status</CardTitle>
      <div className="h-32 xl:h-auto xl:min-h-24 xl:flex-1">
        <SeenGauge percent={total ? Math.round((seen / total) * 100) : 0} />
      </div>
      <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
        {[["Seen", seen], ["Waiting", waiting], ["Skipped", skipped]].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-xl bg-soft/40 px-1 py-1.5">
            <dt className="truncate text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg leading-6 font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function NowServing({ doctors, run, busy }: { doctors: Doctors; run: Run; busy: boolean }) {
  return (
    // on desktop it ends level with the queue card beside it
    <Panel className="flex flex-col md:p-4 xl:h-[25.625rem]">
      <CardTitle icon={Stethoscope} href="/doctors">Now serving</CardTitle>
      <ul className="flex flex-1 flex-col gap-2">
        {!doctors.length && <li className="text-sm text-muted-foreground"><Link href="/doctors" className="font-bold text-link">Add a doctor</Link> to start a queue.</li>}
        {doctors.map((d) => (
          <li key={d.id} className="flex flex-1 flex-col justify-center gap-2 rounded-xl bg-soft/40 px-3 py-2 transition-colors hover:bg-soft">
            <div className="flex items-center gap-2.5">
              <Initials name={d.name} className="size-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{d.name}</p>
                <p className="truncate text-xs text-muted-foreground">{d.room} · {d.waiting.length} waiting</p>
              </div>
              <p className="flex h-10 min-w-11 items-center justify-center rounded-lg bg-card px-2 text-xl font-bold text-primary shadow-xs"><span className="sr-only">Token </span>{d.serving ?? "–"}</p>
            </div>
            <button
              type="button" onClick={() => run(() => callNext(d.id))} disabled={busy || (d.serving === undefined && !d.waiting.length)}
              aria-label={`Call next for ${d.name}`}
              className={cn("h-11 w-full rounded-full bg-card text-xs font-bold text-primary shadow-xs transition-all duration-200 hover:bg-primary hover:text-primary-foreground active:scale-[0.98] disabled:opacity-50 md:h-7", focus)}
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
  const { doctors, user, now } = useClinic();
  const { run, busy, toast, closeToast } = useAction();
  const greeting = now < "12:00" ? "Good Morning" : now < "17:00" ? "Good Afternoon" : "Good Evening";

  return (
    <div className={cn(pageContent, "pb-28 md:pb-6 xl:h-[calc(100dvh-7rem)] xl:gap-3 xl:overflow-hidden xl:pt-1 xl:pb-4")}>
      {/* phones show emergencies before the queue; wide screens put the greeting and queue in the middle, with the side columns reaching the top */}
      <MobileDashboard greeting={greeting} run={run} busy={busy}>
        <Emergencies doctors={doctors} run={run} busy={busy} />
        <ClinicStatus doctors={doctors} />
        <Analytics doctors={doctors} />
      </MobileDashboard>
      <div className="hidden grid-cols-1 items-start md:grid gap-4 xl:min-h-0 xl:flex-1 xl:grid-rows-[auto_minmax(0,1fr)] xl:items-stretch xl:gap-3 lg:grid-cols-2 xl:grid-cols-[280px_minmax(0,1fr)_280px] 2xl:grid-cols-[340px_minmax(0,1fr)_340px]">
        <div className="min-w-0 lg:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:mb-1">
          <PageHeader title={`${greeting}, ${user.name.split(" ")[0]}!`} subtitle="Here's Your Hospital Overview Today" />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-2 lg:order-1 lg:col-span-2 xl:order-none xl:col-span-1 xl:col-start-2 xl:row-start-2 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2">
          <QueueTable doctors={doctors} />
          <div className="grid gap-4 md:grid-cols-2 xl:grow xl:gap-3">
            <Appointments doctors={doctors} run={run} busy={busy} />
            <Analytics doctors={doctors} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-1 lg:order-2 xl:order-none xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0 xl:*:last:grow">
          {/* on desktop these two end level with the queue card */}
          <div className="flex flex-col gap-4 xl:h-[25.625rem] xl:gap-3">
            <Summary doctors={doctors} />
            <Emergencies doctors={doctors} run={run} busy={busy} />
          </div>
          <ClinicStatus doctors={doctors} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 order-3 xl:order-none xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0 xl:*:last:grow">
          <NowServing doctors={doctors} run={run} busy={busy} />
          <Panel className="flex flex-col md:p-4">
            <CardTitle icon={ChartLine}>Patients per hour</CardTitle>
            <div className="h-48 xl:h-auto xl:min-h-28 xl:flex-1">
              <HourlyChart />
            </div>
          </Panel>
        </div>
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
