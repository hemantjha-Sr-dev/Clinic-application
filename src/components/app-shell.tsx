"use client";

import Link from "next/link";
import { CalendarDays, House, LayoutGrid, ListOrdered, Plus, Settings, Stethoscope, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeMenu } from "@/components/theme-picker";
import { cn } from "@/lib/utils";

const sidebar = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/queue", label: "Queue", icon: ListOrdered },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/doctors", label: "Doctors", icon: Stethoscope },
] as const;

const tabs = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/queue", label: "Queue", icon: ListOrdered },
  { href: "/appointments", label: "Bookings", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

const addButton = "absolute -top-6 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full shadow-lg";

export function AppShell({ active, onAdd, children }: {
  active: string;
  /** When set, the mobile + button calls this and is drawn quietly, leaving the page its own primary action. */
  onAdd?: () => void;
  children: React.ReactNode;
}) {
  const navLink = (href: (typeof sidebar)[number]["href"] | "/settings", label: string, Icon: typeof House, iconOnly = false) => (
    <Link
      key={href}
      href={href}
      title={iconOnly ? label : undefined}
      aria-current={active === href ? "page" : undefined}
      className={cn(
        "flex h-9 shrink-0 items-center justify-center gap-2 rounded-full text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ring",
        iconOnly ? "w-10 border bg-card" : "px-3 lg:px-5",
        active === href ? "shine font-semibold text-primary-foreground" : "font-medium text-sidebar-foreground hover:bg-card hover:text-primary",
      )}
    >
      {iconOnly && <Icon className="size-[18px]" />}
      <span className={cn(iconOnly && "sr-only")}>{label}</span>
    </Link>
  );

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 hidden border-b border-border/70 bg-card/75 backdrop-blur-xl md:block">
        <div className="mx-auto flex w-full max-w-[1360px] items-center gap-4 px-6 py-2">
        <div className="flex shrink-0 items-center gap-3">
          <Logo className="size-9 shrink-0" />
          <span className="hidden text-lg font-bold tracking-tight lg:block">Clinic Queue</span>
        </div>
        <nav aria-label="Main" className="flex min-w-0 flex-1 justify-center">
          <div className="flex gap-1 rounded-full bg-muted/80 p-1">
            {sidebar.map((item) => navLink(item.href, item.label, item.icon))}
          </div>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeMenu />
          {navLink("/settings", "Settings", Settings, true)}
        </div>
        </div>
      </header>

      {children}

      {/* some mobile browsers and extensions add inline styles to bottom bars before React loads */}
      <nav
        suppressHydrationWarning
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {tabs.map(({ href, label, icon: Icon }, i) => (
          <Link
            key={href}
            href={href}
            aria-current={active === href ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center gap-1 py-2.5 text-xs text-muted-foreground",
              active === href && "font-semibold text-primary",
              // leave the middle column free for the add button
              i === 2 && "col-start-4",
            )}
          >
            <Icon className="size-6" />
            {label}
          </Link>
        ))}
        {onAdd ? (
          <button type="button" onClick={onAdd} aria-label="Add token" className={cn(addButton, "border-2 border-primary bg-card text-primary")}>
            <Plus className="size-7" />
          </button>
        ) : (
          <Link href="/queue#add" aria-label="Add token" className={cn(addButton, "bg-primary text-primary-foreground shadow-primary/30")}>
            <Plus className="size-7" />
          </Link>
        )}
      </nav>
    </div>
  );
}
