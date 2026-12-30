import { Logo } from "@/components/logo";

/** Top of the phone sign-in screen. Sample numbers, decoration only. */
export function LoginHero() {
  return (
    <div className="flex min-h-32 flex-1 flex-col items-center gap-4 bg-[url(/login-bg.svg)] bg-cover bg-center px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-12 text-hero-foreground md:hidden">
      <div className="flex items-center gap-3">
        <Logo className="size-11 rounded-xl ring-2 ring-hero-foreground/30" />
        <div>
          <p className="text-2xl leading-7 font-extrabold tracking-tight">Clinic Queue</p>
          <p className="text-xs font-semibold opacity-80">Less waiting, more caring</p>
        </div>
      </div>

      <div aria-hidden className="relative flex w-full max-w-sm flex-1 items-center justify-center [@media(max-height:679px)]:hidden">
        <div className="animate-token-in rounded-3xl bg-card px-8 py-3 text-center text-foreground shadow-2xl">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Now serving</p>
          <p className="text-6xl leading-[4rem] font-extrabold text-primary">12</p>
          <p className="text-xs font-semibold">Room 2</p>
        </div>
      </div>
    </div>
  );
}
