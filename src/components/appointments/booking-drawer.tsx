"use client";

import { useState } from "react";
import { z } from "zod";
import { primaryButton, Field } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Picker } from "@/components/picker";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { type Appointment, appointmentStore, book, days, isTaken, NOW, reschedule, TODAY } from "./store";

/** 15-minute slots from 10:00 to 18:00. */
const slots = Array.from({ length: 33 }, (_, i) => {
  const minutes = 600 + i * 15;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
});

const schema = z.object({
  phone: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  name: z.string().trim().min(2, "Enter the patient's name"),
  doctorId: z.string(),
  date: z.string(),
  time: z.string().min(1, "Pick a time slot"),
});
type Values = z.infer<typeof schema>;

function BookingForm({ editing, onClose, onSaved }: {
  editing?: Appointment; onClose: () => void; onSaved: (a: { id: number; date: string }) => void;
}) {
  const all = useStore(appointmentStore);
  const [v, setValues] = useState<Values>({
    phone: editing?.phone ?? "", name: editing?.name ?? "", doctorId: editing?.doctorId ?? doctors[0].id,
    date: editing && editing.date >= TODAY ? editing.date : TODAY, time: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string[]>>>({});
  const [autofilled, setAutofilled] = useState("");

  const set = (change: Partial<Values>) => {
    setValues((old) => ({ ...old, ...change }));
    setErrors((old) => Object.fromEntries(Object.entries(old).filter(([key]) => !(key in change))));
  };

  const setPhone = (value: string) => {
    const phone = value.replace(/\D/g, "").slice(0, 10);
    const known = all.find((a) => a.phone === phone)?.name ?? "";
    // never overwrite a name the user typed
    const fill = v.name === "" || v.name === autofilled;
    set({ phone, ...(fill && { name: known }) });
    if (fill) setAutofilled(known);
  };

  const unavailable = (time: string) =>
    (v.date === TODAY && time.padStart(5, "0") <= NOW) || isTaken(v.doctorId, v.date, time.padStart(5, "0"), editing?.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(v);
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    if (unavailable(result.data.time)) return setErrors({ time: ["That slot is not available"] });
    const data = { ...result.data, time: result.data.time.padStart(5, "0") };
    const id = editing?.id ?? book(data);
    if (editing) reschedule(editing.id, { doctorId: data.doctorId, date: data.date, time: data.time });
    onSaved({ id, date: data.date });
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
        <Field label="Mobile number" type="tel" inputMode="numeric" autoComplete="off" readOnly={!!editing}
          value={v.phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone?.[0]} />
        <Field label="Patient name" autoComplete="off" readOnly={!!editing}
          value={v.name} onChange={(e) => set({ name: e.target.value })} error={errors.name?.[0]} />
        <div className="grid grid-cols-2 gap-4">
          <div className="flex min-w-0 flex-col gap-2 text-sm font-medium">
            Doctor
            <Picker label="Doctor" value={v.doctorId} onChange={(doctorId) => set({ doctorId, time: "" })}
              options={doctors.map((d) => ({ value: d.id, label: d.name }))} />
          </div>
          <div className="flex min-w-0 flex-col gap-2 text-sm font-medium">
            Date
            <Picker label="Date" value={v.date} onChange={(date) => set({ date, time: "" })}
              options={days.map((d) => ({ value: d, label: formatDate(d, { weekday: "short", day: "numeric", month: "short" }) }))} />
          </div>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Time</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((slot) => (
              <button
                key={slot} type="button" disabled={unavailable(slot)} aria-pressed={v.time === slot} onClick={() => set({ time: slot })}
                className={cn(
                  "h-11 rounded-lg border border-input text-[13px] font-semibold tabular-nums transition-colors duration-200 ease-out hover:bg-soft focus-visible:outline-2 focus-visible:outline-ring disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:line-through md:h-9",
                  v.time === slot && "border-primary bg-soft text-primary ring-1 ring-primary",
                )}
              >
                {formatTime(slot)}
              </button>
            ))}
          </div>
          {errors.time && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{errors.time[0]}</p>}
        </fieldset>
      </div>
      <footer className="flex justify-end gap-2 border-t p-4">
        <button type="button" onClick={onClose} className="h-11 rounded-full px-4 text-sm font-bold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring md:h-10">
          Cancel
        </button>
        <button type="submit" className={cn(primaryButton, "h-11 py-0 text-sm md:h-10")}>
          {editing ? "Save new time" : "Book appointment"}
        </button>
      </footer>
    </form>
  );
}

export function BookingDrawer({ open, editing, onClose, onSaved }: {
  open: boolean; editing?: Appointment; onClose: () => void; onSaved: (a: { id: number; date: string }) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none data-[side=right]:md:max-w-[420px] [&_[data-slot=sheet-close]]:size-11">
        <SheetHeader>
          <SheetTitle className="text-lg font-bold">{editing ? "Reschedule appointment" : "New appointment"}</SheetTitle>
        </SheetHeader>
        <BookingForm editing={editing} onClose={onClose} onSaved={onSaved} />
      </SheetContent>
    </Sheet>
  );
}
