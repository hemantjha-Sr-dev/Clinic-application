"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Ellipsis, X, CalendarX } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus } from "@/components/controls";
import { Initials } from "@/components/dashboard/parts";
import type { useAction } from "@/components/use-action";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatTime } from "@/lib/format";
import { byTime, isOpen, statusLabel } from "@/lib/queue";
import type { Appointment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BookingDrawer } from "./booking-drawer";
import { checkIn, setAppointment } from "@/server/actions";

const badge = {
  confirmed: "bg-success-soft before:bg-success",
  pending: "bg-warning-soft text-warning-foreground before:bg-warning",
  arrived: "bg-soft text-primary before:bg-primary",
  cancelled: "bg-muted text-muted-foreground before:bg-muted-foreground",
};
const action = cn("h-9 w-24 rounded-full text-[13px] font-bold whitespace-nowrap transition-all duration-200 ease-out hover:brightness-110 active:scale-[0.98] md:h-8", focus);
// cards below 768px; one 56px line above, with a doctor column once the card is wide enough
export const columns = "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1.5 py-2 md:h-16 md:grid-cols-[72px_minmax(0,1fr)_116px_96px_44px] md:py-0 md:@3xl:grid-cols-[88px_minmax(0,1fr)_150px_132px_104px_44px] md:@5xl:grid-cols-[88px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_88px_132px_104px_44px]";

// a fixed ref callback runs once when the row gets it, not on every render, so it never pulls the scroll back
const reveal = (row: HTMLLIElement | null) => row?.scrollIntoView({ block: "nearest" });

// the board owns the alert, so it stays up when a group empties and its list goes away
type Actions = Pick<ReturnType<typeof useAction>, "run" | "busy" | "setToast">;

export function AppointmentList({ items, highlight, run, busy, setToast }: Actions & { items: Appointment[]; highlight?: string | null }) {
  const { appointments, doctors, today, now } = useClinic();
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const [moving, setMoving] = useState<Appointment | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const nextId = appointments.filter((a) => a.date === today && isOpen(a) && a.time >= now).sort(byTime)[0]?.id;

  useEffect(() => {
    if (flash === null) return;
    const timer = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timer);
  }, [flash]);

  return (
    <div className="@container">
      <ul className="flex flex-col gap-1.5 xl:gap-1">
        {items.map((a) => {
          const open = isOpen(a);
          const late = open && a.date === today && a.time < now;
          const isNext = a.id === nextId;
          const { name: doctor, room } = doctors.find((d) => d.id === a.doctorId) ?? {};
          return (
            <li
              key={a.id}
              ref={a.id === highlight ? reveal : undefined}
              className={cn(
                columns,
                "snap-end rounded-xl border border-transparent bg-soft/40 px-3 max-md:rounded-2xl max-md:border-border xl:h-14 xl:min-h-0 xl:py-1 md:@5xl:!h-12 transition-colors duration-200 ease-out hover:bg-soft",
                isNext && "border-primary/50",
                (a.id === highlight || a.id === flash) && "bg-soft",
              )}
            >
              <div className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto">
                <p className="text-[15px] leading-5 font-bold whitespace-nowrap tabular-nums">{formatTime(a.time)}</p>
                {isNext && <p className="text-xs leading-4 font-bold text-primary">Next</p>}
                {late && <p className="text-xs leading-4 font-bold text-warning-foreground">Late</p>}
              </div>
              <div className="col-span-2 col-start-1 row-start-1 flex min-w-0 items-center gap-3 md:col-span-1 md:col-start-auto md:row-start-auto">
                <Initials name={a.name} className="size-9 text-xs xl:size-8" />
                <div className="min-w-0">
                <p className="truncate text-[15px] leading-5 font-semibold">{a.name}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground max-md:hidden md:@5xl:hidden">{a.phone}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground md:@3xl:hidden"><span className="md:hidden">{a.phone} · </span>{doctor}</p>
                </div>
              </div>
              <p className="hidden truncate text-sm tabular-nums md:@5xl:block">{a.phone}</p>
              <div className="hidden min-w-0 md:@3xl:block">
                <p className="truncate text-sm font-medium">{doctor}</p>
                <p className="truncate text-xs text-muted-foreground md:@5xl:hidden">{room}</p>
              </div>
              <p className="hidden truncate text-sm md:@5xl:block">{room}</p>
              <span className={cn("col-start-2 row-start-2 justify-self-end flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap before:size-1.5 before:rounded-full md:col-start-auto md:row-start-auto md:justify-self-start", badge[a.status])}>
                {statusLabel[a.status]}
              </span>
              <div className="col-start-3 row-start-2 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-auto">
                {a.status === "pending" && (
                  <button type="button" disabled={busy} onClick={() => run(() => setAppointment(a.id, "confirmed"), "Appointment confirmed")} className={cn(action, "bg-warning-soft text-warning-foreground")}>Confirm</button>
                )}
                {a.status === "confirmed" && a.date === today && (
                  <button type="button" disabled={busy} onClick={() => run(() => checkIn(a.id), `${a.name} checked in`)} className={cn(action, "shine text-hero-foreground")}>Check in</button>
                )}
                {a.token && <span className="flex h-8 w-24 items-center justify-center rounded-full bg-card text-[13px] font-bold text-primary shadow-xs">Token {a.token}</span>}
              </div>
              <div className="col-start-3 row-start-1 justify-self-end md:col-start-auto md:row-start-auto">
                {open && (
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Actions for ${a.name}`} className={cn("flex size-9 items-center justify-center rounded-full hover:bg-muted md:size-9 xl:size-8 md:justify-self-end", focus)}>
                      <Ellipsis className="size-[18px]" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem className="min-h-11 md:min-h-9" onClick={() => setMoving(a)}>
                        <CalendarClock /> Reschedule
                      </DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" className="min-h-11 md:min-h-9" onClick={() => setCancelling(a)}>
                        <X /> Cancel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={cancelling !== null} onClose={() => setCancelling(null)} icon={CalendarX}
        title="Cancel this appointment?"
        description={cancelling && `${cancelling.name} at ${formatTime(cancelling.time)} will be marked cancelled.`}
        confirmLabel="Cancel appointment"
        onConfirm={() => { if (cancelling) { const id = cancelling.id; run(() => setAppointment(id, "cancelled"), "Appointment cancelled"); } }}
      />
      <BookingDrawer
        open={!!moving} editing={moving ?? undefined} onClose={() => setMoving(null)}
        onSaved={({ id }) => { setFlash(id); setToast({ message: "Appointment rescheduled" }); }}
      />
    </div>
  );
}
