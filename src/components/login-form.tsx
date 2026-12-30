"use client";

import { useLayoutEffect, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { z } from "zod";
import { Field, focus, outlineButton, primaryButton } from "@/components/controls";
import { cn } from "@/lib/utils";
import { guestSignIn, logIn, signUp } from "@/server/auth-actions";

// roomier than the staff screens; heights are in px so they stay 48 when the desktop font size shrinks
const input = "gap-2 [&_input]:h-[48px] [&_input]:border-primary/80 [&_input]:bg-background [&_input]:py-0 [&_input]:transition-colors [&_input:hover]:border-primary [&_input:focus]:bg-card [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-ring [&_input[aria-invalid=true]]:border-destructive";
const tall = "h-[48px] cursor-pointer md:h-[48px] disabled:cursor-not-allowed disabled:active:scale-100 aria-busy:cursor-progress disabled:opacity-100";
const textLink = `cursor-pointer rounded text-link underline-offset-4 hover:underline active:opacity-70 ${focus}`;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").optional(),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

export function LoginForm({ failed: signInFailed }: { failed: boolean }) {
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ name?: string[]; email?: string[]; password?: string[] }>({});
  const [creating, setCreating] = useState(false);
  const [problem, setProblem] = useState(signInFailed ? "Sign-in did not finish. Try again." : "");
  const [busy, setBusy] = useState<"form" | "guest" | null>(null);

  // Next keeps this page alive but hidden after sign-in, so clear the spinner or it is still stuck on sign-out
  useLayoutEffect(() => () => { setBusy(null); setProblem(""); }, []);

  /** Runs a sign-in action. Success redirects, so anything returned is a problem to show. */
  const attempt = async (kind: "form" | "guest", action: () => Promise<string | undefined | void>) => {
    setBusy(kind);
    setProblem("");
    try {
      const failed = await action();
      if (failed) setProblem(failed);
      else return;
    } catch (error) {
      unstable_rethrow(error);
      setProblem("Couldn\u2019t sign you in. Try again.");
    }
    setBusy(null);
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);
    setErrors({});
    const { name, email, password } = result.data;
    attempt("form", () => (creating ? signUp({ name: name ?? "", email, password }) : logIn({ email, password })));
  };

  return (
    <>
    <h1 className="text-center text-3xl font-extrabold tracking-tight">{creating ? "Sign up" : "Sign in"}</h1>
    <p className="mt-2 mb-6 text-center text-sm text-muted-foreground">{creating ? "Create your staff account." : "Welcome back. Sign in to manage today\u2019s queue."}</p>
    {/* a new key empties the fields when switching */}
    <form key={creating ? "up" : "in"} onSubmit={submit} noValidate className="flex flex-col gap-4">
      {creating && <Field className={input} label="Full name" name="name" autoComplete="name" error={errors.name?.[0]} />}
      <Field className={input} label="Email" name="email" type="email" autoComplete={creating ? "email" : "username"} autoCapitalize="none" spellCheck={false} error={errors.email?.[0]} />
      <div className="relative">
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete={creating ? "new-password" : "current-password"} error={errors.password?.[0]} className={cn(input, "[&_input]:pr-[48px]")} />
        {/* the label (1.25rem) and its gap (8px) sit above, so the button sits inside the input */}
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className={`absolute top-[calc(1.25rem+8px)] right-0 flex size-[48px] cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:text-primary active:bg-soft ${focus}`}>
          {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </div>
      {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
      <button type="submit" disabled={busy !== null} aria-busy={busy === "form"} className={cn(primaryButton, tall, "mt-2")}>
        {busy === "form" && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {busy === "form" ? (creating ? "Creating account\u2026" : "Signing in\u2026") : creating ? "Create account" : "Sign in"}
      </button>
      <button type="button" disabled={busy !== null} aria-busy={busy === "guest"} onClick={() => attempt("guest", guestSignIn)} className={cn(outlineButton, tall)}>
        {busy === "guest" && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        Continue as guest
      </button>
      <p className="text-center text-sm text-muted-foreground">
        {creating ? "Already have an account?" : "New here?"}{" "}
        <button type="button" onClick={() => { setCreating(!creating); setErrors({}); setProblem(""); }} className={`py-2 font-bold ${textLink}`}>
          {creating ? "Sign in" : "Create account"}
        </button>
      </p>
    </form>
    </>
  );
}
