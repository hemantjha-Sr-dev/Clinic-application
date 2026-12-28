"use client";

import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Building2, Clock, LogOut, Settings, X } from "lucide-react";
import { focus, outlineButton, primaryButton } from "@/components/controls";
import { Initials } from "@/components/dashboard/parts";
import { signOut } from "@/lib/session";
import { cn } from "@/lib/utils";

// sample data until sign-in exists
const details = [
  { label: "Clinic", value: "Demo Clinic", icon: Building2 },
  { label: "Hours", value: "9 AM – 5 PM", icon: Clock },
];

/** Header avatar that opens the profile card. */
export function ProfileDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label="Front desk profile" title="Front desk" className={cn("shrink-0 rounded-full", focus)}>
        <Initials name="Front Desk" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-sheet bg-card text-card-foreground shadow-2xl ring-1 ring-border transition duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="h-24 bg-linear-to-br from-hero-from to-hero-to" />
          <Dialog.Close aria-label="Close" className={cn("absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-hero-panel text-hero-foreground hover:brightness-125", focus)}>
            <X aria-hidden className="size-4" />
          </Dialog.Close>
          <div className="flex flex-col items-center gap-4 px-6 pb-6 text-center">
            <Initials name="Front Desk" className="relative -mt-10 size-20 bg-card text-2xl ring-4" />
            <div>
              <Dialog.Title className="text-xl font-bold tracking-tight">Front desk</Dialog.Title>
              <Dialog.Description className="text-[13px] text-muted-foreground">Reception staff</Dialog.Description>
            </div>
            <dl className="grid w-full grid-cols-2 gap-3">
              {details.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex flex-col items-center gap-1 rounded-card border bg-muted/50 p-3">
                  <Icon aria-hidden className="size-5 text-primary" />
                  <dt className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</dt>
                  <dd className="text-sm font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid w-full grid-cols-2 gap-3">
              <Link href="/settings" className={outlineButton}>
                <Settings aria-hidden className="size-4" /> Settings
              </Link>
              <Link href="/login" onClick={signOut} className={primaryButton}>
                <LogOut aria-hidden className="size-4" /> Sign out
              </Link>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
