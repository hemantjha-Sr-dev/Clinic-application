"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarDays, House, LayoutGrid, ListOrdered, PanelLeftClose, PanelLeftOpen, Plus, Settings, Stethoscope, Users } from "lucide-react";
import { Logo } from "@/components/logo";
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

// Remembers whether the desktop sidebar is open, across pages and reloads.
const KEY = "sidebar-open";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function setOpen(open: boolean) {
  localStorage.setItem(KEY, String(open));
  listeners.forEach((l) => l());
}

export function AppShell({ active, children }: { active: string; children: React.ReactNode }) {
  const open = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) !== "false", () => true);
  const row = cn("flex h-12 items-center rounded-xl", open ? "w-full gap-3 px-3" : "w-12 justify-center");

  const sideLink = (href: (typeof sidebar)[number]["href"] | "/settings", label: string, Icon: typeof House) => (
    <Link
      key={href}
      href={href}
      title={open ? undefined : label}
      aria-current={active === href ? "page" : undefined}
      className={cn(
        row,
        "text-sidebar-foreground hover:bg-sidebar-accent",
        active === href && "bg-sidebar-accent font-bold text-sidebar-accent-foreground shadow-sm",
      )}
    >
      <Icon className="size-6 shrink-0" />
      <span className={cn(!open && "sr-only")}>{label}</span>
    </Link>
  );

  return (
    <div className={cn("min-h-dvh", open ? "md:pl-60" : "md:pl-20")}>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 hidden flex-col items-center gap-6 overflow-y-auto bg-sidebar py-6 md:flex",
          open ? "w-60 px-4" : "w-20",
        )}
      >
        <div className={cn("flex items-center gap-3", open && "w-full")}>
          <Logo className="shrink-0" />
          {open && <span className="truncate text-lg font-black">Clinic Queue</span>}
        </div>
        <nav aria-label="Main" className={cn("flex flex-1 flex-col items-center gap-2", open && "w-full")}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            title={open ? undefined : "Open menu"}
            className={cn(row, "text-sidebar-foreground hover:bg-sidebar-accent")}
          >
            {open ? <PanelLeftClose className="size-6 shrink-0" /> : <PanelLeftOpen className="size-6 shrink-0" />}
            {open && <span>Close menu</span>}
          </button>
          {sidebar.map((item) => sideLink(item.href, item.label, item.icon))}
          <div className={cn("mt-auto border-t pt-4", open && "w-full")}>{sideLink("/settings", "Settings", Settings)}</div>
        </nav>
      </aside>

      {children}

      <nav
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
        <Link
          href="/queue#add"
          aria-label="Add token"
          className="absolute -top-6 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30"
        >
          <Plus className="size-7" />
        </Link>
      </nav>
    </div>
  );
}
