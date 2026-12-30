"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CalendarDays, CalendarPlus, CircleCheck, Clock } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus, outlineButton, SearchInput } from "@/components/controls";
import { Panel } from "@/components/dashboard/parts";
import { PageShell } from "@/components/page-shell";
import { Picker } from "@/components/picker";
import { Stats } from "@/components/stats";
import { Toast } from "@/components/toast";
import { useAction } from "@/components/use-action";
import { useHashAction } from "@/components/use-hash-action";
import { addDays } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { byTime } from "@/lib/queue";
import { cn } from "@/lib/utils";
import { BookingDrawer } from "./booking-drawer";
import { AppointmentList, columns } from "./list";

const groups = [
  { label: "Morning", from: "00:00", to: "12:00" },
  { label: "Afternoon", from: "12:00", to: "17:00" },
  { label: "Evening", from: "17:00", to: "24:00" },
];

export function AppointmentBoard() {
  const { appointments: all, doctors, today } = useClinic();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const [chosen, setDate] = useState(today);
  // past midnight the chosen day can drop out of the week
  const date = days.includes(chosen) ? chosen : today;
  const [doctorId, setDoctorId] = useState("all");
  const [query, setQuery] = useState("");
  const [onlyUnconfirmed, setOnlyUnconfirmed] = useState(false);
  const [booking, setBooking] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const { run, busy, toast, setToast, closeToast } = useAction();
  const openDrawer = useCallback(() => setBooking(true), [setBooking]);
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

  const count = (status: string) => ofDay.filter((a) => a.status === status).length;
  const filtering = onlyUnconfirmed && unconfirmed > 0;
  const stats = [
    { label: "Booked", value: total, icon: CalendarDays, tone: "bg-soft text-primary" },
    { label: "Confirmed", value: count("confirmed"), icon: CalendarCheck, tone: "bg-success-soft text-success" },
    {
      label: "Unconfirmed", value: unconfirmed, icon: Clock, tone: "bg-warning-soft text-warning-foreground",
      hint: unconfirmed ? (filtering ? "showing only" : "tap to filter") : undefined,
      toggle: { pressed: filtering, disabled: !unconfirmed, onClick: () => setOnlyUnconfirmed(!onlyUnconfirmed) },
    },
    { label: "Checked in", value: count("arrived"), icon: CircleCheck, tone: "bg-soft text-primary" },
  ];

  return (
    <PageShell active="/appointments" title="Appointments" onNewAppointment={openDrawer} fit>
      <Stats items={stats} />

      <Panel className="flex flex-col gap-3 md:p-4">
        <div role="group" aria-label="Day" className="-mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-7 md:px-0 md:pb-0 md:gap-2">
          {days.map((d) => {
            const booked = ofDoctor.filter((a) => a.date === d && a.status !== "cancelled").length;
            const selected = d === date;
            return (
              <button
                key={d} type="button" aria-pressed={selected} onClick={() => setDate(d)}
                aria-label={`${formatDate(d, { weekday: "long", day: "numeric", month: "long" })}, ${booked} appointments`}
                className={cn(
                  "flex h-20 w-16 shrink-0 snap-start flex-col items-center justify-center gap-0.5 rounded-2xl md:h-18 md:w-auto md:min-w-0 md:shrink md:gap-0 md:rounded-xl xl:h-16 transition-all duration-200 ease-out",
                  focus, selected ? "shine text-hero-foreground" : "bg-soft/40 hover:bg-soft",
                )}
              >
                <span className="text-xs leading-4">{d === today ? "Today" : formatDate(d, { weekday: "short" })}</span>
                <span className="text-lg leading-6 font-bold">{formatDate(d, { day: "numeric" })}</span>
                <span className={cn("text-[11px] leading-4 whitespace-nowrap", !selected && (booked ? "font-semibold text-primary" : "text-muted-foreground"))}>
                  {booked || "–"}<span className="hidden md:inline">{booked ? " booked" : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <SearchInput label="Search by name or mobile" value={query} onChange={setQuery} className="flex-1" />
          <Picker
            label="Doctor" value={doctorId} onChange={setDoctorId} className="md:ml-auto md:w-48"
            options={[{ value: "all", label: "All doctors" }, ...doctors.map((d) => ({ value: d.id, label: d.name }))]}
          />
        </div>
      </Panel>

      <Panel className="p-2 md:p-4 xl:flex xl:min-h-0 xl:!shrink xl:grow xl:flex-col xl:py-3">
        <div className="@container xl:min-h-0 xl:snap-y xl:scroll-pt-9 xl:overflow-y-auto">
        {rows.length > 0 && (
          <div aria-hidden className={cn(columns, "sticky top-0 z-10 hidden border-b bg-card !py-0 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase md:grid md:!h-9")}>
            <span>Time</span><span>Patient</span><span className="hidden md:@5xl:block">Mobile</span><span className="hidden md:@3xl:block">Doctor</span><span className="hidden md:@5xl:block">Room</span><span>Status</span><span>Action</span><span />
          </div>
        )}
        {!rows.length && (
          <div className="flex flex-col items-center gap-4 py-8">
            <span className="flex size-14 items-center justify-center rounded-full bg-soft text-primary">
              <CalendarDays aria-hidden className="size-6" />
            </span>
            <p className="font-semibold">No appointments</p>
            <button type="button" onClick={openDrawer} className={outlineButton}>
              <CalendarPlus className="size-[18px]" /> New appointment
            </button>
          </div>
        )}
        {groups.map((g) => {
          const items = rows.filter((a) => a.time >= g.from && a.time < g.to);
          return items.length ? (
            <section key={g.label}>
              <h2 className="flex items-center gap-2 px-2 pt-3 pb-2 xl:pt-1.5 xl:pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {g.label}
                <span className="rounded-full bg-muted px-2 leading-5">{items.length}</span>
              </h2>
              <AppointmentList items={items} highlight={highlight} run={run} busy={busy} setToast={setToast} />
            </section>
          ) : null;
        })}
        </div>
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
