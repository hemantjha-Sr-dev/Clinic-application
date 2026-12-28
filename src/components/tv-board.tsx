"use client";

import { useDoctors } from "@/components/dashboard/live";
import type { dictionaries } from "@/lib/i18n";

/** One card per doctor, following the live queue. Token numbers only. */
export function TvBoard({ t }: { t: (typeof dictionaries)["en"] }) {
  const doctors = useDoctors();
  return (
    <ul className="grid flex-1 gap-4 md:gap-8 lg:grid-cols-3">
      {doctors.map((d) => (
        <li key={d.id} className="flex min-w-0 flex-col items-center justify-center rounded-sheet bg-card p-6 text-center text-card-foreground">
          <h2 className="text-2xl font-bold md:text-4xl">{d.name}</h2>
          <p className="text-lg text-muted-foreground md:text-2xl">{d.room.replace("Room", t.room)}</p>
          <p className="my-2 text-8xl font-black text-primary lg:text-[11vw] lg:leading-none">{d.serving ?? "–"}</p>
          <p className="rounded-full bg-soft px-5 py-2 text-lg font-semibold md:text-3xl">
            {t.next}: {d.waiting.slice(0, 3).map((p) => p.token).join(", ") || "–"}
          </p>
        </li>
      ))}
    </ul>
  );
}
