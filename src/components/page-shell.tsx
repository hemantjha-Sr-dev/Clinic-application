import Link from "next/link";
import { Bell, CalendarPlus, ChevronDown, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Initials } from "@/components/dashboard/parts";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const button = "flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-10";
const primary = cn(button, "bg-primary text-primary-foreground hover:bg-primary/90");
const outline = cn(button, "border border-input bg-card hover:bg-soft");

/** Title, date and actions, shared by the staff pages. */
export function PageHeader({ title, onNewAppointment }: { title: string; onNewAppointment?: () => void }) {
  const newAppointment = <><CalendarPlus className="size-[18px]" /> New appointment</>;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 className="text-[22px] leading-7 font-black">{title}</h1>
        <p className="text-[13px] leading-4 text-muted-foreground">
          {formatDate(TODAY, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {/* on phones the bottom bar's + button adds tokens */}
        <Link href="/queue#add" className={cn(outline, "hidden md:flex")}>
          <Plus className="size-[18px]" /> Add token
        </Link>
        {onNewAppointment
          ? <button type="button" onClick={onNewAppointment} className={primary}>{newAppointment}</button>
          : <Link href="/appointments#new" className={primary}>{newAppointment}</Link>}
        <button type="button" aria-label="Notifications" className={cn(outline, "relative hidden w-10 justify-center px-0 md:flex")}>
          <Bell className="size-[18px]" />
          <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary" />
        </button>
        <button type="button" className={cn(outline, "hidden pl-1 lg:flex")}>
          <Initials name="Front Desk" className="size-8 text-xs" />
          Front desk
          <ChevronDown className="size-4" />
        </button>
      </div>
    </header>
  );
}

/** Content column used by every staff page: 1200px max, 24px padding, 16px gaps. */
export const pageContent = "mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 md:p-6";

export function PageShell({ active, title, onNewAppointment, children }: {
  active: string; title: string; onNewAppointment?: () => void; children: React.ReactNode;
}) {
  return (
    <AppShell active={active}>
      <main className={cn(pageContent, "pb-28 md:pb-6")}>
        <PageHeader title={title} onNewAppointment={onNewAppointment} />
        {children}
      </main>
    </AppShell>
  );
}
