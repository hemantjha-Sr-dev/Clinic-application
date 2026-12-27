"use client";

import { Check, LogIn, X } from "lucide-react";
import { softButton } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { cn } from "@/lib/utils";
import { type Appointment, cancel, checkIn, confirm, statusLabel, TODAY } from "./store";

export function AppointmentList({ items }: { items: Appointment[] }) {
  return (
    <ul className="divide-y">
      {items.map((a) => {
        const open = a.status === "pending" || a.status === "confirmed";
        return (
          <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-soft text-sm font-bold">{a.time}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{a.name}</p>
              <p className="truncate text-sm text-muted-foreground">
                {doctors.find((d) => d.id === a.doctorId)?.name}
                {a.date !== TODAY && ` · ${Number(a.date.slice(8))}/${Number(a.date.slice(5, 7))}`}
              </p>
              <span className={cn("mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold", a.status === "pending" ? "bg-peach-soft" : "bg-muted")}>
                {a.token ? `Token ${a.token}` : statusLabel[a.status]}
              </span>
            </div>
            {open && (
              <div className="flex gap-2 max-sm:w-full max-sm:flex-wrap">
                {a.status === "pending" && (
                  <button type="button" onClick={() => confirm(a.id)} className={softButton}>
                    <Check className="size-4" /> Confirm
                  </button>
                )}
                {a.status === "confirmed" && a.date === TODAY && (
                  <button type="button" onClick={() => checkIn(a)} className={softButton}>
                    <LogIn className="size-4" /> Check in
                  </button>
                )}
                <button type="button" onClick={() => cancel(a.id)} aria-label={`Cancel ${a.name}`} className={softButton}>
                  <X className="size-4" /> Cancel
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
