import Link from "next/link";
import { Bell, CalendarPlus, ChevronDown, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Initials } from "@/components/dashboard/parts";
import { outlineButton, primaryButton } from "@/components/controls";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Title, date and actions, shared by the staff pages. */
export function PageHeader({ title, onNewAppointment, actions }: {
  title: string; onNewAppointment?: () => void;
  /** Replaces the standard buttons. */
  actions?: React.ReactNode;
}) {
  const newAppointment = <><CalendarPlus className="size-[18px]" /> New appointment</>;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 className="text-2xl leading-8 font-bold tracking-tight">{title}</h1>
        <p className="text-[13px] leading-4 text-muted-foreground">
          {formatDate(TODAY, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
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
        <button type="button" aria-label="Notifications" className={cn(outlineButton, "relative hidden w-10 justify-center px-0 md:flex")}>
          <Bell className="size-[18px]" />
          <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary" />
        </button>
        <button type="button" className={cn(outlineButton, "hidden pl-1 lg:flex")}>
          <Initials name="Front Desk" className="size-8 text-xs" />
          Front desk
          <ChevronDown className="size-4" />
        </button>
        </>}
      </div>
    </header>
  );
}

/** Content column used by every staff page: 1200px max, 24px padding, 16px gaps. */
export const pageContent = "mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 md:p-6";

export function PageShell({ active, title, onNewAppointment, fit, children }: {
  active: string; title: string; onNewAppointment?: () => void; children: React.ReactNode;
  /** One screen on wide desktops; the page's own list scrolls if it runs out of room. */
  fit?: boolean;
}) {
  return (
    <AppShell active={active}>
      <main className={cn(pageContent, "pb-28 md:pb-6", fit && "xl:h-[calc(100dvh-61px)] xl:gap-3 xl:overflow-hidden xl:py-3 xl:*:shrink-0")}>
        <PageHeader title={title} onNewAppointment={onNewAppointment} />
        {children}
      </main>
    </AppShell>
  );
}
