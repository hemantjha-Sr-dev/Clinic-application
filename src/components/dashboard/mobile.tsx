"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, ChevronDown } from "lucide-react";
import { TodayAppointments } from "@/components/appointments/today";
import { callNext } from "@/components/queue/store";
import { Logo } from "@/components/logo";
import { EmergencyAlert } from "./emergency-alert";
import { HourlyChart } from "./charts";
import { doctors as sample } from "./data";
import { useDoctors } from "./live";
import { NowServing } from "./now-serving";
import { Initials, NextPatients, Panel, Progress } from "./parts";
import { SearchBar, StatCards, StatusPanel, WeeklyPanel } from "./sections";

export function MobileDashboard() {
  const [id, setId] = useState(sample[0].id);
  const doctors = useDoctors();
  const doctor = doctors.find((d) => d.id === id) ?? doctors[0];
  const strip = [
    { label: "Waiting", value: doctor.waiting.length },
    { label: "Done", value: doctor.done },
    { label: "Avg wait", value: `${doctor.avgWait}m` },
  ];

  return (
    <div className="pb-28 md:hidden">
      {/* The gradient ends above the first line of text so white text stays at 4.5:1 or better. */}
      <header className="bg-linear-to-b from-hero-from from-0% to-hero-to to-20% px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-14 text-center text-hero-foreground">
        <h1 className="sr-only">Dashboard</h1>
        <div className="flex items-center justify-between gap-2">
          <Logo className="shrink-0 rounded-full ring-2 ring-hero-foreground/40" />
          <div className="relative min-w-0 rounded-full bg-hero-to">
            <select
              aria-label="Doctor" value={id} onChange={(e) => setId(e.target.value)}
              className="w-full appearance-none rounded-full bg-transparent py-2 pr-9 pl-4 font-medium"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id} className="bg-popover text-popover-foreground">{d.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
          </div>
          <button type="button" aria-label="Notifications" className="shrink-0 rounded-full bg-hero-to p-2.5">
            <Bell className="size-5" />
          </button>
        </div>

        <div aria-live="polite">
          <p className="mt-6 font-medium">Now serving</p>
          <p className="text-6xl font-bold tracking-tight">Token {doctor.serving ?? "–"}</p>
        </div>
        <p className="mt-1 text-sm">{doctor.room} · {doctor.done} of {doctor.total} seen</p>

        <dl className="mt-5 grid grid-cols-3 divide-x divide-hero-foreground/20 rounded-card bg-hero-panel py-4">
          {strip.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col px-1">
              <dt className="text-xs">{s.label}</dt>
              <dd className="text-2xl font-bold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="relative -mt-7 flex flex-col gap-5 rounded-t-sheet bg-background p-4">
        <EmergencyAlert />

        <button
          type="button" onClick={() => callNext(doctor.id)}
          className="flex items-center justify-center gap-2 rounded-full bg-primary py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25"
        >
          Next patient <ArrowRight className="size-5" />
        </button>

        <TodayAppointments />

        <SearchBar />

        <section>
          <h2 className="mb-3 text-lg font-semibold">Whole clinic today</h2>
          <StatCards />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Doctors</h2>
            <Link href="/doctors" className="text-sm font-medium text-link">View all</Link>
          </div>
          <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 -mb-4">
            {doctors.map((d) => (
              <li key={d.id} className="w-40 shrink-0 snap-start card-surface rounded-card bg-card p-4">
                <Initials name={d.name} />
                <p className="mt-3 font-medium">{d.name}</p>
                <p className="my-1 text-2xl font-bold">{d.waiting.length}</p>
                <p className="mb-2 text-xs text-muted-foreground">waiting</p>
                <Progress done={d.done} total={d.total} />
              </li>
            ))}
          </ul>
        </section>

        <NowServing />

        <StatusPanel />

        <Panel>
          <h2 className="font-semibold">Patients per hour</h2>
          <div className="mt-3 h-48">
            <HourlyChart />
          </div>
        </Panel>

        <WeeklyPanel />

        <Panel>
          <h2 className="mb-4 text-lg font-semibold">Next patients</h2>
          <NextPatients patients={doctor.waiting.slice(0, 3)} />
        </Panel>
      </div>
    </div>
  );
}
