"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Ellipsis, X } from "lucide-react";
import { doctors } from "@/components/dashboard/data";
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
  confirmed: "bg-success-soft",
  pending: "bg-warning-soft text-warning-foreground",
  arrived: "bg-soft text-primary",
  cancelled: "bg-muted text-muted-foreground",
};
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const action = cn("h-11 rounded-full bg-secondary px-4 text-sm font-bold whitespace-nowrap text-primary transition-colors duration-200 ease-out hover:bg-mid/40 hover:text-foreground md:h-9 md:px-3", focus);
// cards below 768px; one 56px line above, with a doctor column once the card is wide enough
const columns = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 py-3 md:h-14 md:grid-cols-[72px_minmax(0,1fr)_92px_88px_44px] md:py-0 md:@2xl:grid-cols-[88px_minmax(0,1fr)_120px_108px_104px_44px]";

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
      <ul className="divide-y">
        {items.map((a) => {
          const open = isOpen(a);
          const late = open && a.date === TODAY && a.time < NOW;
          const isNext = a.id === nextId;
          const doctor = doctors.find((d) => d.id === a.doctorId)?.name;
          return (
            <li
              key={a.id}
              ref={(el) => { if (a.id === highlight) el?.scrollIntoView({ block: "nearest" }); }}
              className={cn(
                columns,
                "border-l-[3px] border-l-transparent px-2 transition-colors duration-200 ease-out hover:bg-muted/60",
                isNext && "border-l-primary",
                (a.id === highlight || a.id === flash) && "bg-soft",
              )}
            >
              <div className="flex items-center gap-2 md:block">
                <p className="text-[15px] leading-5 font-bold whitespace-nowrap tabular-nums">{formatTime(a.time)}</p>
                {isNext && <p className="text-xs leading-4 font-bold text-primary">Next</p>}
                {late && <p className="text-xs leading-4 font-bold text-warning-foreground">Late</p>}
              </div>
              <div className="col-span-2 row-start-2 min-w-0 md:col-span-1 md:row-start-auto">
                <p className="truncate text-[15px] leading-5 font-semibold">{a.name}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground">{a.phone}</p>
                <p className="truncate text-[13px] leading-4 text-muted-foreground md:@2xl:hidden">{doctor}</p>
              </div>
              <p className="hidden truncate text-sm md:@2xl:block">{doctor}</p>
              <span className={cn("col-start-2 row-start-1 justify-self-end rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap md:col-start-auto md:row-start-auto md:justify-self-start", badge[a.status])}>
                {statusLabel[a.status]}
              </span>
              <div className="col-start-1 row-start-3 md:col-start-auto md:row-start-auto">
                {a.status === "pending" && (
                  <button type="button" onClick={() => confirm(a.id)} className={action}>Confirm</button>
                )}
                {a.status === "confirmed" && a.date === TODAY && (
                  <button type="button" onClick={() => checkIn(a)} className={action}>Check in</button>
                )}
                {a.token && <span className="text-[13px] font-bold">Token {a.token}</span>}
              </div>
              <div className="col-start-2 row-start-3 justify-self-end md:col-start-auto md:row-start-auto">
                {open && (
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Actions for ${a.name}`} className={cn("flex size-11 items-center justify-center rounded-full hover:bg-muted md:size-9 md:justify-self-end", focus)}>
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
