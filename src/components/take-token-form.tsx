"use client";

import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Field, primaryButton, SelectField } from "@/components/controls";
import { takeToken } from "@/server/public-actions";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
});

export function TakeTokenForm({ slug, doctors }: { slug: string; doctors: { id: string; name: string; waiting: number }[] }) {
  const [errors, setErrors] = useState<{ name?: string[]; phone?: string[] }>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const result = schema.safeParse(fields);
    setProblem("");
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    setErrors({});
    setBusy(true);
    try {
      // on success this moves to the token's status page
      const failed = await takeToken({ slug, doctorId: String(fields.doctor), ...result.data });
      if (failed) setProblem(failed);
    } catch (error) {
      unstable_rethrow(error);
      setProblem("Something went wrong. Try again.");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Your name" name="name" autoComplete="name" error={errors.name?.[0]} />
      <Field label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" error={errors.phone?.[0]} />
      <SelectField label="Doctor" name="doctor">
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>{d.name} · {d.waiting} waiting</option>
        ))}
      </SelectField>
      {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
      <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Taking token…" : "Take token"}</button>
    </form>
  );
}
