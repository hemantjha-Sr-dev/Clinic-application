"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, CalendarPlus, Clock, Hourglass, Plus, Search, UserCheck } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus, primaryButton } from "@/components/controls";
import { Notifications } from "@/components/notifications";
import { ProfileDialog } from "@/components/profile-dialog";
import type { useAction } from "@/components/use-action";
import { formatTime } from "@/lib/format";
import { byTime, isOpen, sumBy } from "@/lib/queue";
import type { Appointment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { callNext, checkIn, setAppointment } from "@/server/actions";
import { Initials } from "./parts";

const card = "card-surface rounded-3xl bg-card";
/** A row that swipes sideways, running to both screen edges. */
const rail = "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]";

function Heading({ children, href }: { children: React.ReactNode; href: "/queue" | "/appointments" | "/doctors" }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="text-base font-bold tracking-tight">{children}</h2>
      <Link href={href} className={cn("py-1 text-[13px] font-semibold text-link", focus)}>See All</Link>
    </div>
  );
}

/** The phone dashboard: the next thing to do on top, everything else in swipeable rows. */
export function MobileDashboard({ greeting, run, busy, children }: {
  greeting: string; run: ReturnType<typeof useAction>["run"]; busy: boolean;
  /** Emergencies and charts, shared with the wide dashboard. */
  children: React.ReactNode;
}) {
  const { doctors, appointments, today, user } = useClinic();
  const router = useRouter();
  const open = appointments.filter((a) => a.date === today && isOpen(a)).sort(byTime);
  const next = open[0];
  const later = open.slice(1, 4);
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "";
  const verb = (a: Appointment) => (a.status === "pending" ? "Confirm" : "Check in");
  const act = (a: Appointment) => run(
    () => (a.status === "pending" ? setAppointment(a.id, "confirmed") : checkIn(a.id)),
    a.status === "pending" ? "Appointment confirmed" : `${a.name} checked in`,
  );
  const waiting = sumBy(doctors, (d) => d.waiting.length);
  const seen = sumBy(doctors, (d) => d.done);
  const total = waiting + seen + sumBy(doctors, (d) => (d.current ? 1 : 0));
  const percent = total ? Math.round((seen / total) * 100) : 0;
  const stats = [
    { href: "/queue", label: "Waiting", value: waiting, icon: Hourglass, tone: "bg-warning-soft text-warning-foreground" },
    { href: "/queue", label: "Seen", value: seen, icon: UserCheck, tone: "bg-success-soft text-success" },
    { href: "/appointments", label: "Bookings", value: appointments.filter((a) => a.date === today && a.status !== "cancelled").length, icon: CalendarDays, tone: "bg-soft text-primary" },
  ] as const;

  return (
    <div className="flex min-w-0 flex-col gap-5 md:hidden">
      <header className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 text-2xl leading-7 tracking-tight">
          <span className="block text-muted-foreground">{greeting},</span>
          <span className="block truncate font-extrabold">{user.name.split(" ")[0]}!</span>
        </h1>
        <div className="card-surface flex shrink-0 items-center gap-2 rounded-full bg-card p-1.5">
          <Notifications />
          <ProfileDialog />
        </div>
      </header>

      <form
        role="search"
        className="card-surface flex h-14 items-center gap-2 rounded-full bg-card p-1.5 focus-within:outline-2 focus-within:outline-ring"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/patients?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")).trim())}`);
        }}
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-soft text-primary">
          <Search aria-hidden className="size-5" />
        </span>
        <input type="search" name="q" aria-label="Search patients" placeholder="Name or mobile number" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm placeholder:text-muted-foreground" />
        <button type="submit" aria-label="Search" className={cn("shine flex size-11 shrink-0 items-center justify-center rounded-full text-hero-foreground active:scale-95", focus)}>
          <ArrowRight aria-hidden className="size-5" />
        </button>
      </form>

      <section aria-label="Today" className={cn(card, "p-4")}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-bold">Today&apos;s progress</h2>
          <p className="text-xs text-muted-foreground">{seen} of {total} seen</p>
        </div>
        <div role="progressbar" aria-label="Patients seen" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-linear-to-r from-primary to-success transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
        <ul className="mt-4 grid grid-cols-3 divide-x">
          {stats.map(({ href, label, value, icon: Icon, tone }) => (
            <li key={label}>
              <Link href={href} className={cn("flex flex-col items-center gap-1", focus)}>
                <span className={cn("flex size-10 items-center justify-center rounded-full", tone)}><Icon aria-hidden className="size-5" /></span>
                <span className="text-xl leading-6 font-extrabold">{value}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Next appointment">
        <Heading href="/appointments">Upcoming appointment</Heading>
        {next ? (
          <div className="shine flex flex-col gap-3 rounded-3xl p-4 text-hero-foreground">
            <div className="flex items-center gap-3">
              <Initials name={next.name} className="size-12" />
              <div className="min-w-0">
                <p className="truncate text-base font-bold">{next.name}</p>
                <p className="truncate text-[13px] opacity-80">{doctorName(next.doctorId)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-hero-panel py-1.5 pr-1.5 pl-4 text-[13px] font-semibold">
              <Clock aria-hidden className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">Today · {formatTime(next.time)}</span>
              <button type="button" disabled={busy} onClick={() => act(next)} className={cn("h-9 shrink-0 rounded-full bg-card px-4 text-primary active:scale-95 disabled:opacity-60", focus)}>
                {verb(next)}
              </button>
            </div>
          </div>
        ) : (
          <div className={cn(card, "flex flex-col items-center gap-3 p-4 text-center")}>
            <p className="text-sm text-muted-foreground">No appointments left to check in.</p>
          </div>
        )}
        <Link href="/appointments#new" className={cn(primaryButton, "mt-3 h-12 w-full")}>
          <CalendarPlus className="size-[18px]" /> New appointment
        </Link>
      </section>

      <section aria-label="Now serving">
        <Heading href="/doctors">Now serving</Heading>
        {doctors.length ? (
          <ul className={rail}>
            {doctors.map((d) => (
              <li key={d.id} className={cn(card, "flex w-[70%] shrink-0 snap-start flex-col gap-3 p-4")}>
                <div className="flex items-center gap-3">
                  <Initials name={d.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{d.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{d.room} · {d.waiting.length} waiting</p>
                  </div>
                </div>
                <p className="text-center text-4xl leading-10 font-extrabold text-primary"><span className="sr-only">Token </span>{d.serving ?? "–"}</p>
                <button
                  type="button" disabled={busy || (d.serving === undefined && !d.waiting.length)} onClick={() => run(() => callNext(d.id))}
                  aria-label={`Call next for ${d.name}`}
                  className={cn("h-11 rounded-full bg-soft text-sm font-bold text-primary active:scale-[0.98] disabled:opacity-50", focus)}
                >
                  Call next
                </button>
              </li>
            ))}
            <li className="flex w-32 shrink-0 snap-start">
              <Link href="/doctors#add" className={cn("flex flex-1 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-input text-sm font-bold text-primary", focus)}>
                <span className="flex size-11 items-center justify-center rounded-full bg-soft"><Plus aria-hidden className="size-5" /></span>
                Add doctor
              </Link>
            </li>
          </ul>
        ) : (
          <Link href="/doctors#add" className={cn(card, "flex items-center justify-center gap-2 p-4 text-sm font-bold text-primary", focus)}>
            <Plus aria-hidden className="size-4" /> Add a doctor to start a queue
          </Link>
        )}
      </section>

      {!!later.length && (
        <section aria-label="Later today">
          <Heading href="/appointments">Later today</Heading>
          <ul className="flex flex-col gap-2">
            {later.map((a) => (
              <li key={a.id} className={cn(card, "flex items-center gap-3 rounded-2xl p-3")}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft text-primary"><CalendarDays aria-hidden className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{formatTime(a.time)} · {doctorName(a.doctorId)}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => act(a)} aria-label={`${verb(a)} ${a.name}`} className={cn("h-11 shrink-0 rounded-full bg-soft px-3 text-xs font-bold text-primary disabled:opacity-60", focus)}>
                  {verb(a)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {children}
    </div>
  );
}
