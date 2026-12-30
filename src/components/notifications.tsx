"use client";

import Link from "next/link";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { Popover } from "@base-ui/react/popover";
import { Bell, BellOff, CalendarClock, Check, CheckCheck, Clock, Siren, type LucideIcon } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus } from "@/components/controls";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

// which alerts were read, remembered in this browser and shared by every page's bell
const STORE = "read-notifications";
const listeners = new Set<() => void>();
let fallback = "[]";
const stored = () => {
  try { return localStorage.getItem(STORE) ?? fallback; } catch { return fallback; }
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
const markRead = (ids: string[]) => {
  // keep the newest few hundred so the list does not grow for ever
  fallback = JSON.stringify([...new Set([...(JSON.parse(stored()) as string[]), ...ids])].slice(-300));
  try { localStorage.setItem(STORE, fallback); } catch { /* storage blocked: kept until reload */ }
  listeners.forEach((listener) => listener());
};

type Item = { key: string; href: "/queue" | "/appointments"; kind: string; title: string; note: string; icon: LucideIcon; tone: string };

/** Emergencies waiting, patients due for check-in and today's unconfirmed appointments. */
export function Notifications() {
  const { doctors, appointments, today, now } = useClinic();
  const [open, setOpen] = useState(false);
  // Next keeps a page you leave alive but hidden, so close the list or it is still open on the way back
  useLayoutEffect(() => () => setOpen(false), []);
  const saved = useSyncExternalStore(subscribe, stored, () => "[]");
  const read = new Set(JSON.parse(saved) as string[]);

  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "";
  const todays = appointments.filter((a) => a.date === today);
  const items: Item[] = [
    ...doctors.flatMap((d) =>
      d.waiting.filter((e) => e.emergency).map((e): Item => ({
        key: `emergency:${e.id}`, href: "/queue", kind: "Emergency", title: e.name,
        note: `Token ${e.token} · ${d.name} · ${d.room}`, icon: Siren, tone: "bg-destructive/10 text-destructive",
      })),
    ),
    ...todays.filter((a) => a.status === "confirmed" && a.time <= now).map((a): Item => ({
      key: `due:${a.id}:${today}:${a.time}`, href: "/appointments", kind: "Check-in due", title: a.name,
      note: `Booked ${formatTime(a.time)} · ${doctorName(a.doctorId)} · ${a.phone}`, icon: Clock, tone: "bg-soft text-primary",
    })),
    ...todays.filter((a) => a.status === "pending").map((a): Item => ({
      key: `pending:${a.id}:${today}:${a.time}`, href: "/appointments", kind: "Unconfirmed", title: a.name,
      note: `Today ${formatTime(a.time)} · ${doctorName(a.doctorId)} · ${a.phone}`, icon: CalendarClock, tone: "bg-warning-soft text-warning-foreground",
    })),
  ];
  const unread = items.filter((item) => !read.has(item.key)).length;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger aria-label={`Notifications, ${unread} unread`} className={cn("relative flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-sidebar-foreground hover:bg-soft hover:text-primary", focus)}>
        <Bell aria-hidden className="size-[18px]" />
        {unread > 0 && (
          <span aria-hidden className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground ring-2 ring-card">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Popover.Trigger>
      {open && <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-50">
          <Popover.Popup className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-sheet bg-card text-card-foreground shadow-2xl ring-1 ring-border outline-none animate-in fade-in-0 zoom-in-95">
            <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
              <div>
                <Popover.Title className="font-bold tracking-tight">Notifications</Popover.Title>
                <p className="text-xs text-muted-foreground">{unread ? `${unread} unread` : "You're all caught up"}</p>
              </div>
              {unread > 0 && (
                <button type="button" onClick={() => markRead(items.map((i) => i.key))} className={cn("flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-soft px-3 text-xs font-bold text-primary hover:brightness-95", focus)}>
                  <CheckCheck aria-hidden className="size-4" /> Mark all read
                </button>
              )}
            </div>
            {!items.length ? (
              <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-soft text-primary"><BellOff aria-hidden className="size-5" /></span>
                <p className="text-sm text-muted-foreground">Nothing needs your attention.</p>
              </div>
            ) : (
              <ul className="flex max-h-[min(24rem,60dvh)] flex-col gap-1 overflow-y-auto p-2">
                {items.map(({ key, href, kind, title, note, icon: Icon, tone }) => {
                  const fresh = !read.has(key);
                  return (
                    <li key={key} className={cn("flex items-center gap-1 rounded-2xl pr-2 transition-colors hover:bg-soft", fresh && "bg-soft/50")}>
                      <Link href={href} onClick={() => { markRead([key]); setOpen(false); }} className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2", focus)}>
                        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", tone)}><Icon aria-hidden className="size-5" /></span>
                        <span className={cn("min-w-0 flex-1", !fresh && "opacity-60")}>
                          <span className="block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{kind}</span>
                          <span className="block truncate text-sm font-bold">{title}</span>
                          <span className="block truncate text-xs text-muted-foreground">{note}</span>
                        </span>
                      </Link>
                      {fresh && (
                        <button type="button" onClick={() => markRead([key])} aria-label={`Mark ${title} as read`} title="Mark as read" className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-primary hover:bg-card", focus)}>
                          <Check aria-hidden className="size-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>}
    </Popover.Root>
  );
}
