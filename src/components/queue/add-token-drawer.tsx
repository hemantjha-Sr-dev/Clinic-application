"use client";

import { useRef } from "react";
import { Field, primaryButton, SelectField } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { addToQueue } from "./store";

export function AddTokenDrawer({ open, onOpenChange, doctorId, onAdded }: {
  open: boolean; onOpenChange: (open: boolean) => void; doctorId: string; onAdded: (doctorId: string) => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);

  const submit = (form: FormData) => {
    const name = String(form.get("name")).trim();
    if (!name) return;
    const doctor = String(form.get("doctor"));
    addToQueue(doctor, name, String(form.get("reason")).trim() || "Walk-in");
    onAdded(doctor);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" initialFocus={nameRef}>
        <SheetHeader>
          <SheetTitle className="text-xl font-bold">Add token</SheetTitle>
          <SheetDescription>The patient joins the end of the waiting list.</SheetDescription>
        </SheetHeader>
        <form action={submit} className="flex flex-col gap-4 px-4">
          <Field ref={nameRef} label="Patient name" name="name" required autoComplete="off" />
          <Field label="Reason (optional)" name="reason" autoComplete="off" />
          <SelectField label="Doctor" name="doctor" defaultValue={doctorId}>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} · {d.room}</option>)}
          </SelectField>
          <button type="submit" className={primaryButton}>Add to queue</button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
