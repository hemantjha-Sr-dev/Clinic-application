import { Bell, ChevronDown } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Initials } from "@/components/dashboard/parts";
import { Logo } from "@/components/logo";

export function DesktopHeader({ title }: { title: string }) {
  return (
    <header className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-3xl font-black">{title}</h1>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Notifications" className="relative rounded-xl bg-card p-3">
          <Bell className="size-5" />
          <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-peach-strong" />
        </button>
        <button type="button" className="flex items-center gap-3 rounded-card bg-card py-2 pr-4 pl-2">
          <Initials name="Front Desk" className="size-9" />
          <span className="font-medium">Front desk</span>
          <ChevronDown className="size-4" />
        </button>
      </div>
    </header>
  );
}

/** Staff page frame: gradient header and overlapping sheet on mobile, title bar on desktop. */
export function PageShell({ active, title, subtitle, children }: {
  active: string; title: string; subtitle: string; children: React.ReactNode;
}) {
  return (
    <AppShell active={active}>
      <main className="pb-28 md:p-6 md:pb-6 xl:p-8">
        <header className="bg-linear-to-b from-hero-from from-0% to-hero-to to-40% px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-14 text-center text-hero-foreground md:hidden">
          <div className="flex items-center justify-between gap-2">
            <Logo className="shrink-0 rounded-full ring-2 ring-hero-foreground/40" />
            <button type="button" aria-label="Notifications" className="rounded-full bg-hero-to p-2.5">
              <Bell className="size-5" />
            </button>
          </div>
          <h1 className="mt-5 text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-sm">{subtitle}</p>
        </header>
        <div className="hidden md:block">
          <DesktopHeader title={title} />
        </div>
        <div className="relative -mt-7 rounded-t-sheet bg-background p-4 md:mt-0 md:p-0">{children}</div>
      </main>
    </AppShell>
  );
}
