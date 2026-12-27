"use client";

import { CircleCheck, Hourglass, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusDonut, WeeklyChart } from "./charts";
import { useDoctors } from "./live";
import { Panel } from "./parts";

// Sections shared by the mobile and desktop dashboards.

export function SearchBar() {
  return (
          <div className="flex items-center card-surface rounded-card bg-card px-4 py-3 md:px-5">
            <Search className="size-5 shrink-0" />
            <input
              type="search" aria-label="Search patients or tokens" placeholder="Search..."
              className="min-w-0 flex-1 bg-transparent px-3 py-1 md:px-4 placeholder:text-muted-foreground"
            />
            <button type="button" className="flex items-center gap-2 border-l pl-3 font-medium md:pl-5">
              <SlidersHorizontal className="size-5" /> Filters
            </button>
          </div>
  );
}

export function StatCards() {
  const doctors = useDoctors();
  const stats = [
    { label: "Waiting", value: doctors.reduce((n, d) => n + d.waiting.length, 0), icon: Hourglass, tone: "bg-soft text-primary" },
    { label: "Done today", value: doctors.reduce((n, d) => n + d.done, 0), icon: CircleCheck, tone: "bg-success-soft text-success" },
  ];

  return (
          <div className="grid grid-cols-2 gap-3 md:gap-5">
            {stats.map(({ label, value, icon: Icon, tone }) => (
              <Panel key={label}>
                <h2 className="text-lg font-bold">{label}</h2>
                <div className="mt-3 flex items-center gap-3 md:gap-4">
                  <span className={cn("flex size-12 shrink-0 md:size-16 items-center justify-center rounded-full", tone)}>
                    <Icon className="size-6 md:size-7" />
                  </span>
                  <p className="text-3xl md:text-4xl font-black">{value}</p>
                </div>
              </Panel>
            ))}
          </div>
  );
}

export function StatusPanel({ className }: { className?: string }) {
  const doctors = useDoctors();
  const statuses = [
    { label: "Waiting", count: doctors.reduce((n, d) => n + d.waiting.length, 0), color: "var(--primary)" },
    { label: "Done", count: doctors.reduce((n, d) => n + d.done, 0), color: "var(--success)" },
    { label: "Skipped", count: doctors.reduce((n, d) => n + d.skipped, 0), color: "var(--warning)" },
  ];
  const statusTotal = statuses.reduce((sum, s) => sum + s.count, 0);

  return (
        <Panel className={className}>
          <h2 className="text-lg font-bold">Token status</h2>
          <div className="relative mx-auto my-4 h-44">
            <StatusDonut statuses={statuses} />
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-xl font-black">
              {statusTotal}
            </p>
          </div>
          <ul className="divide-y text-sm">
            {statuses.map((s) => (
              <li key={s.label} className="flex items-center gap-3 py-2.5">
                <span className="size-5 rounded-md" style={{ background: s.color }} />
                <span className="flex-1 font-medium">{s.label}</span>
                <span className="font-bold">{s.count}</span>
              </li>
            ))}
          </ul>
        </Panel>
  );
}

export function WeeklyPanel({ className }: { className?: string }) {
  return (
        <Panel className={className}>
          <h2 className="mb-3 text-lg font-bold">This week</h2>
          <div className="h-56">
            <WeeklyChart />
          </div>
        </Panel>
  );
}
