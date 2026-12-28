"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bell, CalendarDays, House, LayoutGrid, ListOrdered, Plus, Search, Settings, Stethoscope, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { ProfileDialog } from "@/components/profile-dialog";
import { ThemeMenu } from "@/components/theme-picker";
import { isSignedIn } from "@/lib/session";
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
  const router = useRouter();
  // staff screens start at sign-in
  useEffect(() => {
    if (!isSignedIn()) router.replace("/login");
  }, [router]);

  const navLink = (href: (typeof sidebar)[number]["href"] | "/settings", label: string, Icon: typeof House, iconOnly = false) => (
    <Link
      key={href}
      href={href}
      title={iconOnly ? label : undefined}
      aria-current={active === href ? "page" : undefined}
      className={cn(
        "flex h-9 shrink-0 items-center justify-center gap-2 rounded-full text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ring",
        iconOnly ? "size-10 border bg-card" : "px-3 lg:px-5 xl:px-3 2xl:px-5",
        active === href ? "shine font-semibold text-hero-foreground" : "font-medium text-sidebar-foreground hover:bg-card hover:text-primary",
      )}
    >
      {iconOnly && <Icon className="size-[18px]" />}
      <span className={cn(iconOnly && "sr-only")}>{label}</span>
    </Link>
  );

  return (
    <div className="min-h-dvh">
      <header className="page-wash sticky top-0 z-30 hidden md:block">
        {/* 76px high; the columns match the dashboard grid */}
        <div className="mx-auto flex h-19 w-full max-w-[1920px] items-center gap-4 px-6 xl:grid xl:grid-cols-[280px_minmax(0,1fr)_auto] xl:gap-3 2xl:grid-cols-[340px_minmax(0,1fr)_auto]">
        <div className="flex shrink-0 items-center gap-3">
          <Logo className="size-9 shrink-0" />
          <span className="hidden text-lg font-bold tracking-tight lg:block">Clinic Queue</span>
        </div>
        <nav aria-label="Main" className="flex min-w-0 flex-1 justify-center xl:justify-start">
          <div className="flex gap-1 rounded-full bg-muted/80 p-1">
            {sidebar.map((item) => navLink(item.href, item.label, item.icon))}
          </div>
        </nav>
        <div className="flex shrink-0 items-center gap-2 xl:justify-end">
          <form
            role="search"
            className="mr-1 hidden h-10 w-44 items-center gap-2 rounded-full border border-input bg-card px-4 focus-within:outline-2 focus-within:outline-ring xl:flex 2xl:w-64"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/patients?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")).trim())}`);
            }}
          >
            <input type="search" name="q" aria-label="Search patients" placeholder="Search patients" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            <button type="submit" aria-label="Search" className="text-muted-foreground hover:text-primary">
              <Search aria-hidden className="size-4" />
            </button>
          </form>
          <button type="button" aria-label="Notifications" className="relative flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-sidebar-foreground hover:bg-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">
            <Bell aria-hidden className="size-[18px]" />
            <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary" />
          </button>
          <ThemeMenu />
          {navLink("/settings", "Settings", Settings, true)}
          <ProfileDialog />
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
