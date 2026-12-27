"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Field, primaryButton } from "@/components/controls";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<{ email?: string[]; password?: string[] }>({});

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    // Demo only: no authentication yet.
    router.push("/dashboard");
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email?.[0]} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" error={errors.password?.[0]} />
      <button type="submit" className={primaryButton}>Sign in</button>
      <p className="text-center text-sm text-muted-foreground">Demo screen: sign-in is not connected yet.</p>
    </form>
  );
}
