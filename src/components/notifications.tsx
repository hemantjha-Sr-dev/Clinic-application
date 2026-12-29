"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus } from "@/components/controls";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Emergencies waiting and today's unconfirmed appointments. */
export function Notifications() {
  const { doctors, appointments, today } = useClinic();
  const items = [
    ...doctors.flatMap((d) =>
      d.waiting.filter((e) => e.emergency).map((e) => ({ key: e.id, href: "/queue", title: `Emergency: ${e.name}`, note: `Token ${e.token} · ${d.name}` })),
    ),
    ...appointments
      .filter((a) => a.date === today && a.status === "pending")
      .map((a) => ({ key: a.id, href: "/appointments", title: `${a.name} is unconfirmed`, note: `Today at ${formatTime(a.time)}` })),
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Notifications, ${items.length}`} className={cn("relative flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-sidebar-foreground hover:bg-soft hover:text-primary", focus)}>
        <Bell aria-hidden className="size-[18px]" />
        {items.length > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {!items.length && <p className="p-3 text-sm text-muted-foreground">Nothing needs your attention.</p>}
        {items.map((item) => (
          <DropdownMenuItem key={item.key} render={<Link href={item.href} />} className="flex-col items-start gap-0 p-2">
            <span className="font-semibold">{item.title}</span>
            <span className="text-xs text-muted-foreground">{item.note}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
