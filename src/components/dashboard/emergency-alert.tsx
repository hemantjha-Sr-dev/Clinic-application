"use client";

import { Siren } from "lucide-react";
import { callNext } from "@/components/queue/store";
import { useDoctors } from "./live";

/** Shown only while an emergency patient is waiting. */
export function EmergencyAlert() {
  // waiting lists put emergencies first, so callNext calls exactly the patient shown
  const urgent = useDoctors().flatMap((d) => (d.waiting[0]?.emergency ? [{ doctor: d, patient: d.waiting[0] }] : []));
  const count = useDoctors().reduce((n, d) => n + d.waiting.filter((e) => e.emergency).length, 0);
  if (!urgent.length) return null;
  const [{ doctor, patient }] = urgent;

  return (
    <div role="alert" className="flex items-center gap-3 rounded-card border border-destructive bg-destructive/10 py-2 pr-2 pl-4">
      <Siren className="size-5 shrink-0 text-destructive" />
      <p className="min-w-0 flex-1 text-sm">
        <span className="font-bold text-destructive">Emergency: </span>
        <span className="font-bold">{patient.name}</span> · {doctor.name}
        {count > 1 && <span className="text-muted-foreground"> · +{count - 1} more</span>}
      </p>
      <button
        type="button" onClick={() => callNext(doctor.id)}
        className="shrink-0 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground"
      >
        Call now
      </button>
    </div>
  );
}
