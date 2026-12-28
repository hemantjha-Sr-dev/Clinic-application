import type { Metadata } from "next";
import { LoginArt } from "@/components/login-art";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Sign in · Clinic Queue" };

export default function LoginPage() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden p-4 md:p-10">
      {/* big soft shapes behind the card: top right and bottom left */}
      <div aria-hidden className="absolute -top-[20vmax] -right-[10vmax] -z-10 size-[48vmax] rounded-full bg-mid/50" />
      <div aria-hidden className="absolute -bottom-[22vmax] -left-[14vmax] -z-10 size-[52vmax] rounded-full bg-mid/50" />
      <div className="border-2 border-b-4 border-primary shadow-[inset_0_2px_0_var(--card),0_10px_0_-3px_var(--hero-to),0_32px_60px_-16px_color-mix(in_srgb,var(--hero-to)_55%,transparent)] relative grid w-full max-w-6xl md:max-w-[min(1400px,86vw)] md:border-[10px] md:border-hero-to md:shadow-[inset_0_0_0_2px_var(--mid),0_0_0_2px_var(--mid),0_40px_80px_-20px_color-mix(in_srgb,var(--hero-to)_60%,transparent)] items-center gap-8 rounded-sheet bg-card p-6 pt-24 md:min-h-[min(760px,82dvh)] md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:px-12 md:pt-28 md:pb-8">
        <div className="absolute top-6 left-6 flex items-center gap-3 md:left-12">
          <Logo className="size-12 -rotate-6 rounded-xl drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--primary)_55%,transparent)] md:size-14" />
          <div>
            <p className="text-2xl leading-7 font-extrabold tracking-tight md:text-3xl md:leading-8">
              Clinic <span className="bg-linear-to-r from-primary via-success to-warning bg-clip-text text-transparent">Queue</span>
            </p>
            <p className="text-xs font-semibold text-muted-foreground">Less waiting, more caring</p>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm">
          <LoginForm />
        </div>
        {/* phones keep just the form */}
        <div className="mx-auto hidden w-full max-w-3xl md:block">
          <LoginArt />
        </div>
      </div>
    </main>
  );
}
