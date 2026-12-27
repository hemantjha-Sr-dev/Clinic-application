"use client";

import { useEffect } from "react";

export type ToastData = { message: string; undo?: () => void } | null;

/** Bottom toast that dismisses itself after 5 seconds. */
export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center md:bottom-6">
      {toast && (
        <div className="pointer-events-auto flex min-h-12 items-center gap-4 rounded-full bg-foreground py-0.5 pr-1 pl-5 text-sm font-semibold text-background shadow-lg motion-safe:animate-token-in">
          {toast.message}
          {toast.undo ? (
            <button
              type="button" onClick={() => { toast.undo?.(); onClose(); }}
              className="h-11 rounded-full px-4 font-bold underline underline-offset-4 hover:bg-background/15 focus-visible:outline-2 focus-visible:outline-background"
            >
              Undo
            </button>
          ) : <span className="h-11 w-3" />}
        </div>
      )}
    </div>
  );
}
