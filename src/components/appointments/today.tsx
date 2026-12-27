"use client";

import Link from "next/link";
import { Panel } from "@/components/dashboard/parts";
import { useStore } from "@/lib/store";
import { AppointmentList } from "./list";
import { appointmentStore, byTime, TODAY } from "./store";

/** Dashboard summary: today's next few appointments that still need action. */
export function TodayAppointments({ className }: { className?: string }) {
  const today = useStore(appointmentStore).filter((a) => a.date === TODAY && a.status !== "cancelled");
  const open = today.filter((a) => a.status !== "arrived").sort(byTime);
  const unconfirmed = today.filter((a) => a.status === "pending").length;

  return (
    <Panel className={className}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Today&apos;s appointments</h2>
        <Link href="/appointments" className="shrink-0 text-sm font-bold text-link">View all</Link>
      </div>
      <p className="mb-1 text-sm text-muted-foreground">
        {today.length} booked · {unconfirmed} unconfirmed
      </p>
      {open.length ? <AppointmentList items={open.slice(0, 3)} />
        : <p className="py-4 text-muted-foreground">Everyone has checked in.</p>}
    </Panel>
  );
}
