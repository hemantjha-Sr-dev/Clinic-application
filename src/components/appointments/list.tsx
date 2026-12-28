"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Ellipsis, X } from "lucide-react";
import { focus } from "@/components/controls";
import { doctorById } from "@/components/dashboard/data";
import { Initials } from "@/components/dashboard/parts";
import { Toast, type ToastData } from "@/components/toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BookingDrawer } from "./booking-drawer";
import { type Appointment, appointmentStore, byTime, cancel, checkIn, confirm, isOpen, NOW, statusLabel, TODAY } from "./store";

const badge = {
  confirmed: "bg-success-soft before:bg-success",
  pending: "bg-warning-soft text-warning-foreground before:bg-warning",
  arrived: "bg-soft text-primary before:bg-primary",
  cancelled: "bg-muted text-muted-foreground before:bg-muted-foreground",
};
const action = cn("h-11 w-24 rounded-full text-[13px] font-bold whitespace-nowrap transition-all duration-200 ease-out hover:brightness-110 active:scale-[0.98] md:h-8", focus);
// cards below 768px; one 56px line above, with a doctor column once the card is wide enough
export const columns = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 py-3 md:h-16 md:grid-cols-[72px_minmax(0,1fr)_116px_96px_44px] md:py-0 md:@3xl:grid-cols-[88px_minmax(0,1fr)_150px_132px_104px_44px]";

// a fixed ref callback runs once when the row gets it, not on every render, so it never pulls the scroll back
const reveal = (row: HTMLLIElement | null) => row?.scrollIntoView({ block: "nearest" });

export function AppointmentList({ items, highlight }: { items: Appointment[]; highlight?: number | null }) {
  const all = useStore(appointmentStore);
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const [moving, setMoving] = useState<Appointment | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastData>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const nextId = all.filter((a) => a.date === TODAY && isOpen(a) && a.time >= NOW).sort(byTime)[0]?.id;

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
          const late = open && a.date === TODAY && a.time < NOW;
          const isNext = a.id === nextId;
          const { name: doctor, room } = doctorById(a.doctorId) ?? {};
          return (
            <li
              key={a.id}
              ref={a.id === highlight ? reveal : undefined}
              className={cn(
                columns,
                "snap-end rounded-xl border border-transparent bg-soft/40 px-3 xl:h-14 xl:min-h-0 xl:py-1 transition-colors duration-200 ease-out hover:bg-soft",
                isNext && "border-primary/50",
                (a.id === highlight || a.id === flash) && "bg-soft",
              )}
            >
              <div className="flex items-center gap-2 md:block">
                <p className="text-[15px] leading-5 font-bold whitespace-nowrap tabular-nums">{formatTime(a.time)}</p>
                {isNext && <p className="text-xs leading-4 font-bold text-primary">Next</p>}
                {late && <p className="text-xs leading-4 font-bold text-warning-foreground">Late</p>}
              </div>
              <div className="col-span-2 row-start-2 flex min-w-0 items-center gap-3 md:col-span-1 md:row-start-auto">
                <Initials name={a.name} className="size-9 text-xs xl:size-8" />
                <div className="min-w-0">
                <p className="truncate text-[15px] leading-5 font-semibold">{a.name}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground">{a.phone}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground md:@3xl:hidden">{doctor}</p>
                </div>
              </div>
              <div className="hidden min-w-0 md:@3xl:block">
                <p className="truncate text-sm font-medium">{doctor}</p>
                <p className="truncate text-xs text-muted-foreground">{room}</p>
              </div>
              <span className={cn("col-start-2 row-start-1 justify-self-end flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap before:size-1.5 before:rounded-full md:col-start-auto md:row-start-auto md:justify-self-start", badge[a.status])}>
                {statusLabel[a.status]}
              </span>
              <div className="col-start-1 row-start-3 md:col-start-auto md:row-start-auto">
                {a.status === "pending" && (
                  <button type="button" onClick={() => confirm(a.id)} className={cn(action, "bg-warning-soft text-warning-foreground")}>Confirm</button>
                )}
                {a.status === "confirmed" && a.date === TODAY && (
                  <button type="button" onClick={() => checkIn(a)} className={cn(action, "shine text-hero-foreground")}>Check in</button>
                )}
                {a.token && <span className="flex h-8 w-24 items-center justify-center rounded-full bg-card text-[13px] font-bold text-primary shadow-xs">Token {a.token}</span>}
              </div>
              <div className="col-start-2 row-start-3 justify-self-end md:col-start-auto md:row-start-auto">
                {open && (
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Actions for ${a.name}`} className={cn("flex size-11 items-center justify-center rounded-full hover:bg-muted md:size-9 xl:size-8 md:justify-self-end", focus)}>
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

      <AlertDialog open={!!cancelling} onOpenChange={(o) => !o && setCancelling(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelling && `${cancelling.name} at ${formatTime(cancelling.time)} will be marked cancelled.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 md:h-9">Keep it</AlertDialogCancel>
            <AlertDialogAction variant="destructive" className="h-11 md:h-9" onClick={() => { if (cancelling) cancel(cancelling.id); setCancelling(null); }}>
              Cancel appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <BookingDrawer
        open={!!moving} editing={moving ?? undefined} onClose={() => setMoving(null)}
        onSaved={({ id }) => { setFlash(id); setToast({ message: "Appointment rescheduled" }); }}
      />
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
