import { ChevronLeft, ChevronRight, CircleCheck, Hourglass, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusDonut, WeeklyChart } from "./charts";
import { statuses, totals } from "./data";
import { Panel } from "./parts";

// Sections shared by the mobile and desktop dashboards.

// December 2026, Monday first. 30 Nov leads and 1–3 Jan trail.
const days = [
  { d: 30, out: true },
  ...Array.from({ length: 31 }, (_, i) => ({ d: i + 1, out: false })),
  ...[1, 2, 3].map((d) => ({ d, out: true })),
];
const today = 27;

export function SearchBar() {
  return (
          <div className="flex items-center rounded-card bg-card px-4 py-3 md:px-5">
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
  const stats = [
    { label: "Waiting", value: totals.waiting, icon: Hourglass, tone: "bg-soft" },
    { label: "Done today", value: totals.done, icon: CircleCheck, tone: "bg-peach-soft" },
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

export function Calendar() {
  return (
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <button type="button" aria-label="Previous month" className="rounded-full bg-muted p-2">
                <ChevronLeft className="size-4" />
              </button>
              <h2 className="font-bold">December 2026</h2>
              <button type="button" aria-label="Next month" className="rounded-full bg-muted p-2">
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 justify-items-center gap-y-1 text-sm">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <span key={d} className="py-1 text-xs font-bold">{d}</span>
              ))}
              {days.map(({ d, out }) => (
                <span
                  key={`${out}-${d}`}
                  aria-current={!out && d === today ? "date" : undefined}
                  className={cn(
                    "flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-muted-foreground",
                    out && "invisible",
                    !out && d === today && "bg-primary font-bold text-primary-foreground",
                  )}
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
  );
}

export function StatusPanel() {
  const statusTotal = statuses.reduce((sum, s) => sum + s.count, 0);

  return (
        <Panel>
          <h2 className="text-lg font-bold">Token status</h2>
          <div className="relative mx-auto my-4 h-44">
            <StatusDonut />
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

export function WeeklyPanel() {
  return (
        <Panel>
          <h2 className="mb-3 text-lg font-bold">This week</h2>
          <div className="h-56">
            <WeeklyChart />
          </div>
        </Panel>
  );
}
