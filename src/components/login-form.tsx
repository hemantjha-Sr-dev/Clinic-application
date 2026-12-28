"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Info, LoaderCircle } from "lucide-react";
import { z } from "zod";
import { Field, focus, outlineButton, primaryButton } from "@/components/controls";
import { guestLogin, logIn, signUp } from "@/lib/session";
import { cn } from "@/lib/utils";

// roomier than the staff screens; heights are in px so they stay 48 when the desktop font size shrinks
const input = "gap-2 [&_input]:h-[48px] [&_input]:border-primary/80 [&_input]:bg-background [&_input]:py-0 [&_input]:transition-colors [&_input:hover]:border-primary [&_input:focus]:bg-card [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-ring [&_input[aria-invalid=true]]:border-destructive";
const tall = "h-[48px] cursor-pointer md:h-[48px] disabled:cursor-not-allowed disabled:active:scale-100 aria-busy:cursor-progress aria-busy:opacity-100";
const textLink = `cursor-pointer rounded text-link underline-offset-4 hover:underline active:opacity-70 ${focus}`;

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
  const [resetNote, setResetNote] = useState(false);
  const [busy, setBusy] = useState<"form" | "guest" | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    setProblem("");
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    setErrors({});
    const { name, email, password } = result.data;
    setBusy("form");
    try {
      const failed = await (creating ? signUp(name ?? "", email, password) : logIn(email, password));
      // stays busy on success, until the dashboard replaces this page
      if (!failed) return router.push("/dashboard");
      setProblem(failed);
    } catch {
      setProblem("Couldn\u2019t sign you in. Try again.");
    }
    setBusy(null);
  };

  return (
    <>
    <h1 className="text-4xl font-extrabold tracking-tight">{creating ? "Sign up" : "Sign in"}</h1>
    <p className="mt-2 mb-6 text-sm text-muted-foreground">{creating ? "Create your staff account." : "Welcome back. Sign in to manage today\u2019s queue."}</p>
    {/* a new key empties the fields when switching */}
    <form key={creating ? "up" : "in"} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="flex items-start gap-2 rounded-xl bg-soft px-4 py-2 text-xs">
        <Info aria-hidden className="size-4 shrink-0 text-primary" />
        Demo: accounts stay in this browser only. Don&apos;t use a real password.
      </p>
      {creating && <Field className={input} label="Full name" name="name" autoComplete="name" error={errors.name?.[0]} />}
      <Field className={input} label="Email" name="email" type="email" autoComplete={creating ? "email" : "username"} autoCapitalize="none" spellCheck={false} error={errors.email?.[0]} />
      <div className="relative">
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete={creating ? "new-password" : "current-password"} error={errors.password?.[0]} className={cn(input, "[&_input]:pr-[48px]")} />
        {/* the label (1.25rem) and its gap (8px) sit above, so the button sits inside the input */}
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className={`absolute top-[calc(1.25rem+8px)] right-0 flex size-[48px] cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:text-primary active:bg-soft ${focus}`}>
          {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
        {!creating && (
          <button type="button" onClick={() => setResetNote(true)} className={`absolute top-0 right-0 text-sm font-semibold ${textLink}`}>
            Forgot password?
          </button>
        )}
      </div>
      {resetNote && !creating && <p role="status" className="text-sm text-muted-foreground">Password reset isn&apos;t available in this demo. Create a new account or explore the demo.</p>}
      {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
      <button type="submit" disabled={busy !== null} aria-busy={busy === "form"} className={cn(primaryButton, tall, "mt-2")}>
        {busy === "form" && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {busy === "form" ? (creating ? "Creating account\u2026" : "Signing in\u2026") : creating ? "Create account" : "Sign in"}
      </button>
      <button type="button" disabled={busy !== null} aria-busy={busy === "guest"} onClick={() => { setBusy("guest"); guestLogin(); router.push("/dashboard"); }} className={cn(outlineButton, tall)}>
        {busy === "guest" && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {busy === "guest" ? "Opening demo\u2026" : "Explore the demo"}
      </button>
      <p className="text-center text-sm text-muted-foreground">
        {creating ? "Already have an account?" : "New here?"}{" "}
        <button type="button" onClick={() => { setCreating(!creating); setErrors({}); setProblem(""); setResetNote(false); }} className={`py-2 font-bold ${textLink}`}>
          {creating ? "Sign in" : "Create account"}
        </button>
      </p>
    </form>
    </>
  );
}
