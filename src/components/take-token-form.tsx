"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Field, primaryButton, SelectField } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
});

export function TakeTokenForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<{ name?: string[]; phone?: string[] }>({});

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    // Demo only: nothing is saved; shows a sample token.
    router.push("/t/13");
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Your name" name="name" autoComplete="name" error={errors.name?.[0]} />
      <Field label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" error={errors.phone?.[0]} />
      <SelectField label="Doctor" name="doctor">
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>{d.name} · {d.total - d.done} waiting</option>
        ))}
      </SelectField>
      <button type="submit" className={primaryButton}>Take token</button>
    </form>
  );
}
