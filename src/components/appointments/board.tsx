"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, Search } from "lucide-react";
import { doctors } from "@/components/dashboard/data";
import { Panel } from "@/components/dashboard/parts";
import { PageShell } from "@/components/page-shell";
import { Picker } from "@/components/picker";
import { Toast, type ToastData } from "@/components/toast";
import { useHashAction } from "@/components/use-hash-action";
import { formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BookingDrawer } from "./booking-drawer";
import { AppointmentList } from "./list";
import { appointmentStore, byTime, days, TODAY } from "./store";

const groups = [
  { label: "Morning", from: "00:00", to: "12:00" },
  { label: "Afternoon", from: "12:00", to: "17:00" },
  { label: "Evening", from: "17:00", to: "24:00" },
];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function AppointmentBoard() {
  const all = useStore(appointmentStore);
  const [date, setDate] = useState(TODAY);
  const [doctorId, setDoctorId] = useState("all");
  const [query, setQuery] = useState("");
  const [onlyUnconfirmed, setOnlyUnconfirmed] = useState(false);
  const [booking, setBooking] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastData>(null);
  const openDrawer = useCallback(() => setBooking(true), []);
  const closeToast = useCallback(() => setToast(null), []);
  useHashAction("#new", openDrawer);

  useEffect(() => {
    if (highlight === null) return;
    const timer = setTimeout(() => setHighlight(null), 3000);
    return () => clearTimeout(timer);
  }, [highlight]);

  const ofDoctor = all.filter((a) => doctorId === "all" || a.doctorId === doctorId);
  const ofDay = ofDoctor.filter((a) => a.date === date);
  const unconfirmed = ofDay.filter((a) => a.status === "pending").length;
  const total = ofDay.filter((a) => a.status !== "cancelled").length;
  const text = query.trim().toLowerCase();
  const rows = ofDay
    .filter((a) => (!onlyUnconfirmed || !unconfirmed || a.status === "pending") && `${a.name} ${a.phone}`.toLowerCase().includes(text))
    .sort(byTime);

  return (
    <PageShell active="/appointments" title="Appointments" onNewAppointment={openDrawer}>
      <div className="flex flex-wrap items-center gap-2 md:gap-4">
        <div role="group" aria-label="Day" className="grid w-full grid-cols-7 gap-1 md:w-auto md:gap-2">
          {days.map((d) => {
            const count = ofDoctor.filter((a) => a.date === d && a.status !== "cancelled").length;
            const selected = d === date;
            return (
              <button
                key={d} type="button" aria-pressed={selected} onClick={() => setDate(d)}
                aria-label={`${formatDate(d, { weekday: "long", day: "numeric", month: "long" })}, ${count} appointments`}
                className={cn(
                  "flex h-16 min-w-0 flex-col items-center justify-center rounded-xl border transition-colors duration-200 ease-out md:w-14",
                  focus, selected ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-soft",
                )}
              >
                <span className="text-xs leading-4">{formatDate(d, { weekday: "short" })}</span>
                <span className="text-base leading-5 font-bold tabular-nums">{formatDate(d, { day: "numeric" })}</span>
                <span className="text-xs leading-4 font-semibold">{count || "–"}</span>
              </button>
            );
          })}
        </div>
        <Picker
          label="Doctor" value={doctorId} onChange={setDoctorId} className="md:w-40"
          options={[{ value: "all", label: "All doctors" }, ...doctors.map((d) => ({ value: d.id, label: d.name }))]}
        />
        <label className="flex h-11 min-w-48 flex-1 items-center gap-2 rounded-xl border border-input bg-card px-3 focus-within:outline-2 focus-within:outline-ring md:h-10">
          <Search className="size-[18px] shrink-0 text-muted-foreground" />
          <input
            type="search" aria-label="Search by name or mobile" placeholder="Name or mobile" value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <p className="-my-2 flex items-center gap-1 text-[13px] text-muted-foreground">
        {total} appointment{total === 1 ? "" : "s"} ·
        <button
          type="button" aria-pressed={onlyUnconfirmed && !!unconfirmed} disabled={!unconfirmed} onClick={() => setOnlyUnconfirmed(!onlyUnconfirmed)}
          className={cn("min-h-11 rounded-full px-2 font-bold underline underline-offset-4 disabled:no-underline md:min-h-8", focus, onlyUnconfirmed && unconfirmed ? "bg-warning-soft text-warning-foreground" : "hover:text-foreground")}
        >
          {unconfirmed} unconfirmed
        </button>
      </p>

      <Panel className="p-2 md:p-4">
        {!rows.length && (
          <div className="flex flex-col items-center gap-4 py-8">
            <p className="font-semibold">No appointments</p>
            <button type="button" onClick={openDrawer} className={cn("flex h-11 items-center gap-2 rounded-full border border-input bg-card px-4 text-sm font-bold hover:bg-soft md:h-10", focus)}>
              <CalendarPlus className="size-[18px]" /> New appointment
            </button>
          </div>
        )}
        {groups.map((g) => {
          const items = rows.filter((a) => a.time >= g.from && a.time < g.to);
          return items.length ? (
            <section key={g.label}>
              <h2 className="px-2 pt-2 pb-1 text-xs font-bold text-muted-foreground uppercase">{g.label}</h2>
              <AppointmentList items={items} highlight={highlight} />
            </section>
          ) : null;
        })}
      </Panel>

      <BookingDrawer
        open={booking} onClose={() => setBooking(false)}
        onSaved={({ id, date }) => {
          // make sure the new row is not hidden by the current filters
          setDate(date);
          setDoctorId("all");
          setQuery("");
          setOnlyUnconfirmed(false);
          setHighlight(id);
          setToast({ message: "Appointment booked" });
        }}
      />
      <Toast toast={toast} onClose={closeToast} />
    </PageShell>
  );
}
