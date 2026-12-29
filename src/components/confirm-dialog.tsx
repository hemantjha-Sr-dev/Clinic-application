"use client";

import type { LucideIcon } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Asks before something destructive. */
export function ConfirmDialog({ open, onClose, onConfirm, icon: Icon, title, description, cancelLabel = "Keep it", confirmLabel }: {
  open: boolean; onClose: () => void; onConfirm: () => void;
  icon: LucideIcon; title: string; description: React.ReactNode; cancelLabel?: string; confirmLabel: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent className="gap-6 rounded-card p-6 shadow-2xl">
        <AlertDialogHeader className="gap-2">
          <span className="mb-2 flex size-16 items-center justify-center rounded-full bg-destructive/15 text-destructive ring-8 ring-destructive/5">
            <Icon aria-hidden className="size-7" />
          </span>
          <AlertDialogTitle className="text-xl font-bold tracking-tight">{title}</AlertDialogTitle>
          <AlertDialogDescription className="leading-6">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="m-0 gap-3 border-0 bg-transparent p-0">
          <AlertDialogCancel className="rounded-full font-bold">{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction className="rounded-full bg-destructive font-bold text-white shadow-md hover:bg-destructive/90" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
