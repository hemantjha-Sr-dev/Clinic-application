"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CalendarPlus, CircleCheck } from "lucide-react";
import { z } from "zod";
import { useClinic } from "@/components/clinic-context";
import { Field } from "@/components/controls";
import { Initials } from "@/components/dashboard/parts";
import { choice, Drawer, DrawerBody, DrawerFooter, DrawerSection } from "@/components/drawer";
import { addDays, daySlots } from "@/lib/clock";
import { formatDate, formatTime } from "@/lib/format";
import type { Appointment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { bookAppointment, rescheduleAppointment } from "@/server/actions";

const periods = [
  { label: "Morning", from: 0, to: 12 },
  { label: "Afternoon", from: 12, to: 16 },
  { label: "Evening", from: 16, to: 24 },
];

const schema = z.object({
  phone: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  name: z.string().trim().min(2, "Enter the patient's name"),
  doctorId: z.string().min(1, "Add a doctor first, on the Doctors page"),
  date: z.string(),
  time: z.string().min(1, "Pick a time slot"),
});
type Values = z.infer<typeof schema>;

function BookingForm({ editing, onClose, onSaved }: {
  editing?: Appointment; onClose: () => void; onSaved: (a: { id: string; date: string }) => void;
}) {
  const { doctors, appointments, patients, today, now, clinic } = useClinic();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const slots = daySlots(clinic.opens, clinic.closes);
  const [age, setAge] = useState("");
  const [confirmed, setConfirmed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [v, setValues] = useState<Values>({
    phone: editing?.phone ?? "", name: editing?.name ?? "", doctorId: editing?.doctorId ?? doctors[0]?.id ?? "",
    date: editing && editing.date >= today ? editing.date : today, time: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string[]>>>({});
  const [autofilled, setAutofilled] = useState("");

  const set = (change: Partial<Values>) => {
    setValues((old) => ({ ...old, ...change }));
    setErrors((old) => Object.fromEntries(Object.entries(old).filter(([key]) => !(key in change))));
  };

  const setPhone = (value: string) => {
    const phone = value.replace(/\D/g, "").slice(0, 10);
    const known = patients.find((a) => a.phone === phone)?.name ?? "";
    // never overwrite a name the user typed
    const fill = v.name === "" || v.name === autofilled;
    set({ phone, ...(fill && { name: known }) });
    if (fill) setAutofilled(known);
  };

  const unavailable = (time: string) =>
    (v.date === today && time <= now) ||
    appointments.some((a) => a.id !== editing?.id && a.status !== "cancelled" && a.doctorId === v.doctorId && a.date === v.date && a.time === time);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(v);
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    const { doctorId, date, time, name, phone } = result.data;
    if (unavailable(time)) return setErrors({ time: ["That slot is not available"] });
    setBusy(true);
    const saved = await (editing
      ? rescheduleAppointment(editing.id, { doctorId, date, time })
      : bookAppointment({ doctorId, date, time, name, phone, confirmed, age: age ? Number(age) : undefined })
    ).catch(() => ({ error: "Something went wrong. Try again.", id: undefined, date: undefined }));
    setBusy(false);
    if (!saved.id || !saved.date) return setErrors({ time: [saved.error ?? "That slot is not available"] });
    onSaved({ id: saved.id, date: saved.date });
    onClose();
  };

  // shown above the buttons, where it is seen without scrolling
  const problem = errors.doctorId?.[0] ?? errors.phone?.[0] ?? errors.name?.[0] ?? errors.time?.[0];

  const free = slots.filter((slot) => !unavailable(slot)).length;
  const doctor = doctors.find((d) => d.id === v.doctorId);

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DrawerBody>
        <DrawerSection
          title="Patient"
          hint={!editing && autofilled && v.name === autofilled && (
            <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold">
              <CircleCheck aria-hidden className="size-3.5 text-success" /> Returning patient
            </span>
          )}
        >
          <div className="flex flex-col gap-3">
            <Field label="Mobile number" type="tel" inputMode="numeric" autoComplete="off" placeholder="10-digit number" readOnly={!!editing}
              value={v.phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone?.[0]} />
            <Field label="Patient name" autoComplete="off" placeholder="Full name" readOnly={!!editing}
              value={v.name} onChange={(e) => set({ name: e.target.value })} error={errors.name?.[0]} />
            {!editing && (
              <>
                <Field label="Age (optional)" type="number" min={0} max={130} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
                <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                  <input type="checkbox" className="size-4 accent-primary" checked={!confirmed} onChange={(e) => setConfirmed(!e.target.checked)} />
                  Patient still needs to confirm
                </label>
              </>
            )}
          </div>
        </DrawerSection>

        <DrawerSection title="Doctor">
          {!doctors.length && (
            <p className="text-sm text-muted-foreground">
              No doctor yet. <Link href="/doctors" className="font-bold text-link underline">Add a doctor</Link> before booking.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {doctors.map((d) => {
              const on = v.doctorId === d.id;
              return (
                <button
                  key={d.id} type="button" aria-pressed={on} onClick={() => set({ doctorId: d.id, time: "" })}
                  className={cn("flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-3", choice(on))}
                >
                  <Initials name={d.name} className="size-9" />
                  <span className="max-w-full truncate text-[13px] font-semibold">{d.name}</span>
                  <span className={cn("text-xs", !on && "text-muted-foreground")}>{d.room}</span>
                </button>
              );
            })}
          </div>
        </DrawerSection>

        <DrawerSection title="Date" hint={<span className="text-xs font-semibold">{formatDate(v.date, { month: "long", year: "numeric" })}</span>}>
          <div className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:grid md:grid-cols-7 md:gap-1.5 md:pb-0">
            {days.map((d) => (
              <button
                key={d} type="button" aria-pressed={v.date === d} onClick={() => set({ date: d, time: "" })}
                aria-label={formatDate(d, { weekday: "long", day: "numeric", month: "long" })}
                className={cn("flex h-16 w-14 shrink-0 snap-start flex-col items-center justify-center rounded-xl md:h-14 md:w-auto md:min-w-0 md:shrink", choice(v.date === d))}
              >
                <span className="text-[11px] leading-4">{d === today ? "Today" : formatDate(d, { weekday: "short" })}</span>
                <span className="text-base leading-5 font-bold">{formatDate(d, { day: "numeric" })}</span>
              </button>
            ))}
          </div>
        </DrawerSection>

        <DrawerSection title="Time" hint={<span className="text-xs text-muted-foreground">{free} slots free</span>}>
          <div className="flex flex-col gap-3" aria-invalid={!!errors.time}>
            {periods.map(({ label, from, to }) => {
              const group = slots.filter((slot) => parseInt(slot) >= from && parseInt(slot) < to && !unavailable(slot));
              if (!group.length) return null;
              return (
                <div key={label}>
                  <p className="mb-1.5 text-xs font-semibold">{label}</p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {group.map((slot) => (
                      <button
                        key={slot} type="button" aria-pressed={v.time === slot} onClick={() => set({ time: slot })}
                        className={cn("h-11 rounded-full text-[13px] font-semibold whitespace-nowrap md:h-9", choice(v.time === slot))}
                      >
                        {formatTime(slot)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {!free && <p className="text-sm text-muted-foreground">No free slots. Try another date or doctor.</p>}
          </div>
        </DrawerSection>
      </DrawerBody>

      <DrawerFooter submit={editing ? "Save new time" : "Book appointment"} onCancel={onClose} busy={busy}>
        <div aria-live="polite" className={cn("flex items-center gap-3 rounded-xl px-3 py-2", problem ? "bg-destructive/10" : "bg-soft")}>
          <CalendarCheck aria-hidden className={cn("size-5 shrink-0", problem ? "text-destructive" : "text-primary")} />
          {problem ? <p className="font-semibold text-destructive">{problem}</p> : (
            <p className="min-w-0">
              <span className="block truncate font-semibold">
                {formatDate(v.date, { weekday: "short", day: "numeric", month: "short" })} · {v.time ? formatTime(v.time) : "choose a time"}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{doctor?.name} · {doctor?.room}</span>
            </p>
          )}
        </div>
      </DrawerFooter>
    </form>
  );
}

export function BookingDrawer({ open, editing, onClose, onSaved }: {
  open: boolean; editing?: Appointment; onClose: () => void; onSaved: (a: { id: string; date: string }) => void;
}) {
  return (
    <Drawer
      open={open} onClose={onClose} icon={CalendarPlus}
      title={editing ? "Reschedule appointment" : "New appointment"}
      description={editing ? `Pick a new slot for ${editing.name}` : "Book a slot in under a minute"}
    >
      <BookingForm editing={editing} onClose={onClose} onSaved={onSaved} />
    </Drawer>
  );
}
