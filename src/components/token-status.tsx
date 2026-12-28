"use client";

import { BellRing, CircleCheck, Clock, Users } from "lucide-react";
import { useDoctors } from "@/components/dashboard/live";
import { Panel, Progress } from "@/components/dashboard/parts";
import { PublicShell } from "@/components/public-shell";
import { queueStore } from "@/components/queue/store";
import { useStore } from "@/lib/store";

/** A patient's place in one doctor's queue, following it live. */
export function TokenStatus({ token, doctorId }: { token: number; doctorId?: string }) {
  const doctors = useDoctors();
  const queues = useStore(queueStore);
  const doctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];
  const entry = queues[doctor.id].find((e) => e.token === token);
  // the patient with the doctor counts as ahead too
  const ahead = entry?.status === "waiting" ? doctor.waiting.findIndex((e) => e.token === token) + (doctor.current ? 1 : 0) : 0;
  const [message, Icon] =
    !entry ? (["Token not found, ask at the front desk", Clock] as const)
      : entry.status === "done" ? (["This token is done", CircleCheck] as const)
        : entry.status === "serving" ? (["It is your turn", BellRing] as const)
          : entry.status === "skipped" ? (["You were skipped, ask at the front desk", BellRing] as const)
            : ahead <= 3 ? (["Almost your turn, stay nearby", BellRing] as const)
              : (["Please wait, we will call you", Clock] as const);

  return (
    <PublicShell title={`Token ${token}`} subtitle={`${doctor.name} · ${doctor.room}`}>
      <p role="status" className="flex items-center gap-3 rounded-card bg-banner p-4 font-bold text-banner-foreground">
        <Icon className="size-6 shrink-0" /> {message}
      </p>
      <dl className="grid grid-cols-3 gap-3 text-center">
        {([["Now serving", doctor.serving ?? "–", Users], ["Ahead of you", ahead, Users], ["Approx. wait", `${ahead * 6}m`, Clock]] as const).map(([label, value]) => (
          <Panel key={label} className="px-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </Panel>
        ))}
      </dl>
      <Panel>
        <h2 className="mb-3 font-bold">Queue progress</h2>
        <Progress done={doctor.done} total={doctor.done + ahead + 1} />
      </Panel>
    </PublicShell>
  );
}
