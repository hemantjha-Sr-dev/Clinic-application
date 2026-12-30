"use client";

import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastData = { message: string; error?: boolean; undo?: () => void } | null;

/** Top toast that dismisses itself after 5 seconds, with a bar showing the time left. */
export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  const bar = useRef<HTMLSpanElement>(null);
  // Next keeps a page you leave alive but hidden, so drop its alert or it replays on the way back
  useEffect(() => () => onClose(), [onClose]);
  useEffect(() => {
    if (!toast) return;
    bar.current?.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 5000, fill: "forwards" });
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    // phone-preview extensions add inline styles to fixed boxes before React loads
    <div suppressHydrationWarning role="status" className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-center">
      {toast && (
        <div className="card-surface pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-2xl bg-card p-3 pb-4 text-foreground shadow-xl motion-safe:animate-token-in">
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", toast.error ? "bg-destructive/10 text-destructive" : "bg-success-soft text-success")}>
            {toast.error ? <CircleAlert aria-hidden className="size-5" /> : <CircleCheck aria-hidden className="size-5" />}
          </span>
          <p className="min-w-0 flex-1 text-sm font-semibold">{toast.message}</p>
          {toast.undo && (
            <button
              type="button" onClick={() => { toast.undo?.(); onClose(); }}
              className="h-9 rounded-full bg-soft px-4 text-sm font-bold text-primary hover:brightness-95 focus-visible:outline-2"
            >
              Undo
            </button>
          )}
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-2">
            <X aria-hidden className="size-4" />
          </button>
          <span ref={bar} aria-hidden className={cn("absolute inset-x-0 bottom-0 h-1 origin-left", toast.error ? "bg-destructive" : "bg-success")} />
        </div>
      )}
    </div>
  );
}
