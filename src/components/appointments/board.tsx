"use client";

import { useState } from "react";
import { z } from "zod";
import { Field, primaryButton, SelectField, Tabs } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Panel } from "@/components/dashboard/parts";
import { useStore } from "@/lib/store";
import { AppointmentList } from "./list";
import { appointmentStore, book, byTime, isTaken, TODAY } from "./store";

const tabs = [{ value: "today", label: "Today" }, { value: "upcoming", label: "Upcoming" }] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter the patient's name"),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  doctorId: z.string(),
  date: z.string().min(1, "Pick a date").refine((d) => d >= TODAY, "Pick today or later"),
  time: z.string().min(1, "Pick a time"),
});

export function AppointmentBoard() {
  const all = useStore(appointmentStore);
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("today");
  const [errors, setErrors] = useState<Partial<Record<keyof z.infer<typeof schema>, string[]>>>({});
  const rows = all.filter((a) => (tab === "today" ? a.date === TODAY : a.date > TODAY)).sort(byTime);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    const a = result.data;
    if (isTaken(a.doctorId, a.date, a.time)) return setErrors({ time: ["This slot is already booked"] });
    book(a);
    setErrors({});
    setTab(a.date === TODAY ? "today" : "upcoming");
    form.reset();
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,2fr)]">
      <Panel>
        <Tabs label="Which appointments" options={tabs} value={tab} onChange={setTab} />
        {rows.length ? <div className="mt-2"><AppointmentList items={rows} /></div>
          : <p className="py-8 text-center text-muted-foreground">No appointments.</p>}
      </Panel>

      <Panel id="book">
        <h2 className="mb-3 text-lg font-bold">Book appointment</h2>
        <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
          <Field label="Patient name" name="name" autoComplete="off" error={errors.name?.[0]} className="sm:col-span-2" />
          <Field label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="off" error={errors.phone?.[0]} />
          <SelectField label="Doctor" name="doctorId">
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </SelectField>
          <Field label="Date" name="date" type="date" min={TODAY} defaultValue={TODAY} error={errors.date?.[0]} />
          <Field label="Time" name="time" type="time" error={errors.time?.[0]} />
          <button type="submit" className={`${primaryButton} sm:col-span-2`}>Book appointment</button>
        </form>
      </Panel>
    </div>
  );
}
