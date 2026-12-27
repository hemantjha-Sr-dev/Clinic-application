"use client";

import { callNext } from "@/components/queue/store";
import { cn } from "@/lib/utils";
import { useDoctors } from "./live";
import { NextPatients, Panel } from "./parts";

const MINUTES_PER_PATIENT = 6;

export function NowServing({ className }: { className?: string }) {
  const doctors = useDoctors();
  const upcoming = doctors
    .flatMap((d) =>
      d.waiting.map((e, i) => ({ ...e, id: `${d.id}-${e.token}`, note: d.name, wait: (i + 1) * MINUTES_PER_PATIENT })),
    )
    .sort((a, b) => Number(!!b.emergency) - Number(!!a.emergency) || a.wait - b.wait)
    .slice(0, 5)
    .map((e) => ({ ...e, meta: <span className="shrink-0 text-sm font-bold">~{e.wait}m</span> }));

  return (
    <Panel className={cn("md:p-4", className)}>
      <h2 className="text-lg font-bold">Now serving</h2>
      <ul className="mt-2 divide-y">
        {doctors.map((d) => (
          <li key={d.id} className="flex items-center gap-2 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft text-lg font-black text-primary">
              <span className="sr-only">Token </span>
              {d.serving ?? "–"}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate text-base font-bold">{d.name}</p>
              <p className="truncate text-muted-foreground">{d.room}</p>
              <p className="truncate text-muted-foreground">{d.waiting.length} waiting</p>
            </div>
            <button
              type="button" onClick={() => callNext(d.id)} disabled={d.serving === undefined && !d.waiting.length}
              aria-label={`Next patient for ${d.name}`}
              className="shrink-0 rounded-full bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              Next
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mt-3 mb-3 border-t pt-4 font-bold">Next waiting</h3>
      {upcoming.length ? <NextPatients patients={upcoming} />
        : <p className="text-muted-foreground">No one is waiting.</p>}
    </Panel>
  );
}
