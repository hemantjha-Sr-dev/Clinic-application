import Link from "next/link";
import { CalendarPlus, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { outlineButton, primaryButton } from "@/components/controls";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Title, date and actions, shared by the staff pages. */
export function PageHeader({ title, subtitle, onNewAppointment, actions }: {
  title: string;
  /** Shown under the title instead of today's date. */
  subtitle?: string; onNewAppointment?: () => void;
  /** Replaces the standard buttons. */
  actions?: React.ReactNode;
}) {
  const newAppointment = <><CalendarPlus className="size-[18px]" /> New appointment</>;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 className="text-2xl leading-8 font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-[13px] leading-4 text-muted-foreground">
          {subtitle ?? formatDate(TODAY, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {actions ?? <>
        {/* on phones the bottom bar's + button adds tokens */}
        <Link href="/queue#add" className={cn(outlineButton, "hidden md:flex")}>
          <Plus className="size-[18px]" /> Add token
        </Link>
        {onNewAppointment
          ? <button type="button" onClick={onNewAppointment} className={primaryButton}>{newAppointment}</button>
          : <Link href="/appointments#new" className={primaryButton}>{newAppointment}</Link>}
        </>}
      </div>
    </header>
  );
}

/** Content column used by every staff page: follows the screen up to 1920px, 24px padding, 16px gaps. */
export const pageContent = "mx-auto flex w-full max-w-[1920px] flex-col gap-4 p-4 md:p-6";

export function PageShell({ active, title, onNewAppointment, fit, children }: {
  active: string; title: string; onNewAppointment?: () => void; children: React.ReactNode;
  /** One screen on wide desktops; the page's own list scrolls if it runs out of room. */
  fit?: boolean;
}) {
  return (
    <AppShell active={active}>
      <main className={cn(pageContent, "pb-28 md:pb-6", fit && "xl:h-[calc(100dvh-76px)] xl:gap-3 xl:overflow-hidden xl:py-3 xl:*:shrink-0")}>
        <PageHeader title={title} onNewAppointment={onNewAppointment} />
        {children}
      </main>
    </AppShell>
  );
}
