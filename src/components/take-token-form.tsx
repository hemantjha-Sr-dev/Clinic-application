"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Field, primaryButton, SelectField } from "@/components/controls";
import { useDoctors } from "@/components/dashboard/live";
import { addToQueue } from "@/components/queue/store";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
});

export function TakeTokenForm() {
  const router = useRouter();
  const doctors = useDoctors();
  const [errors, setErrors] = useState<{ name?: string[]; phone?: string[] }>({});

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    const doctorId = String(new FormData(e.currentTarget).get("doctor"));
    const token = addToQueue(doctorId, result.data.name, "Self check-in");
    router.push(`/t/${token}?d=${doctorId}`);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Your name" name="name" autoComplete="name" error={errors.name?.[0]} />
      <Field label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" error={errors.phone?.[0]} />
      <SelectField label="Doctor" name="doctor">
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>{d.name} · {d.waiting.length} waiting</option>
        ))}
      </SelectField>
      <button type="submit" className={primaryButton}>Take token</button>
    </form>
  );
}
