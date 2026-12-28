"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { Field, focus, outlineButton, primaryButton } from "@/components/controls";
import { guestLogin, logIn, signUp } from "@/lib/session";
import { cn } from "@/lib/utils";

// roomier than the staff screens: taller, tinted until focused
const input = "[&_input]:h-12 [&_input]:bg-background [&_input]:transition-shadow [&_input]:outline-none [&_input:focus]:border-primary [&_input:focus]:bg-card [&_input:focus]:shadow-[0_0_0_4px_var(--soft)] [&_input[aria-invalid=true]]:border-destructive";
const tall = "h-12 md:h-12";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").optional(),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

export function LoginForm() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ name?: string[]; email?: string[]; password?: string[] }>({});
  const [creating, setCreating] = useState(false);
  const [problem, setProblem] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    setProblem("");
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    setErrors({});
    const { name, email, password } = result.data;
    const failed = await (creating ? signUp(name ?? "", email, password) : logIn(email, password));
    if (failed) return setProblem(failed);
    router.push("/dashboard");
  };

  return (
    <>
    <h1 className="text-4xl font-extrabold tracking-tight">{creating ? "Sign up" : "Login"}</h1>
    <p className="mt-2 mb-7 text-sm text-muted-foreground">{creating ? "Create your staff account." : "Welcome back. Sign in to manage today\u2019s queue."}</p>
    {/* a new key empties the fields when switching */}
    <form key={creating ? "up" : "in"} onSubmit={submit} noValidate className="flex flex-col gap-4">
      {creating && <Field className={input} label="Full name" name="name" autoComplete="name" error={errors.name?.[0]} />}
      <Field className={input} label="Email" name="email" type="email" autoComplete="email" error={errors.email?.[0]} />
      <div className="relative">
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete={creating ? "new-password" : "current-password"} error={errors.password?.[0]} className={cn(input, "[&_input]:pr-12")} />
        {/* 26px is the label and its gap, so the button sits inside the input */}
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className={`absolute top-[26px] right-1 flex size-12 items-center justify-center rounded-lg text-muted-foreground hover:text-primary ${focus}`}>
          {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </div>
      {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
      <button type="submit" className={cn(primaryButton, tall, "mt-1")}>{creating ? "Create account" : "Sign in"}</button>
      <button type="button" onClick={() => { guestLogin(); router.push("/dashboard"); }} className={cn(outlineButton, tall)}>Continue as guest</button>
      <p className="text-center text-sm text-muted-foreground">
        {creating ? "Already have an account?" : "New here?"}{" "}
        <button type="button" onClick={() => { setCreating(!creating); setErrors({}); setProblem(""); }} className={`rounded py-2 font-bold text-link ${focus}`}>
          {creating ? "Sign in" : "Create account"}
        </button>
      </p>
      <p className="text-center text-xs text-muted-foreground">Demo: accounts stay in this browser only. Don&apos;t use a real password.</p>
    </form>
    </>
  );
}
