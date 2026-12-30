"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Building2, Clock, LogOut, Settings, X } from "lucide-react";
import { focus, outlineButton, primaryButton } from "@/components/controls";
import { useClinic } from "@/components/clinic-context";
import { Initials } from "@/components/dashboard/parts";
import { formatTime } from "@/lib/format";
import { logOut } from "@/server/auth-actions";
import { cn } from "@/lib/utils";

/** Header avatar that opens the profile card. */
export function ProfileDialog() {
  const { user, clinic } = useClinic();
  const [open, setOpen] = useState(false);
  // Next keeps a page you leave alive but hidden, so close the card or it is still open on the way back
  useLayoutEffect(() => () => setOpen(false), []);
  const details = [
    { label: "Clinic", value: clinic.name, icon: Building2 },
    { label: "Hours", value: `${formatTime(clinic.opens)} – ${formatTime(clinic.closes)}`, icon: Clock },
  ];
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label="Your profile" title={user.name} className={cn("shrink-0 rounded-full", focus)}>
        <Initials name={user.name} />
      </Dialog.Trigger>
      {/* removed at once, with no exit animation left over to replay when this page is shown again */}
      {open && <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-sheet bg-card text-card-foreground shadow-2xl ring-1 ring-border transition duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="shine flex flex-col items-center gap-3 px-6 pt-10 pb-6 text-center text-hero-foreground">
            <Initials name={user.name} className="size-20 bg-card text-2xl ring-4 ring-hero-foreground/25" />
            <div className="w-full min-w-0">
              <Dialog.Title className="truncate text-xl font-bold tracking-tight">{user.name}</Dialog.Title>
              <Dialog.Description className="truncate text-[13px] opacity-80">{user.email}</Dialog.Description>
            </div>
          </div>
          <Dialog.Close aria-label="Close" className={cn("absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-hero-panel text-hero-foreground hover:brightness-125", focus)}>
            <X aria-hidden className="size-4" />
          </Dialog.Close>
          <div className="flex flex-col gap-4 p-5">
            <dl className="divide-y rounded-card border bg-muted/40">
              {details.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="ml-auto min-w-0 truncate text-sm font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/settings" onClick={() => setOpen(false)} className={outlineButton}>
                <Settings aria-hidden className="size-4" /> Settings
              </Link>
              <button type="button" onClick={() => { setOpen(false); logOut(); }} className={primaryButton}>
                <LogOut aria-hidden className="size-4" /> Sign out
              </button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>}
    </Dialog.Root>
  );
}
