"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Spinner } from "@/components/ui/spinner";

// how many actions are saving right now, anywhere on the staff screens
let pending = 0;
const listeners = new Set<() => void>();
const change = (by: number) => {
  pending += by;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

/** Shows the global loader for as long as `busy` is true. */
export function useLoading(busy?: boolean) {
  useEffect(() => {
    if (!busy) return;
    change(1);
    return () => change(-1);
  }, [busy]);
}

export function GlobalLoader() {
  const busy = useSyncExternalStore(subscribe, () => pending > 0, () => false);
  return busy && (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/10 backdrop-blur-[2px]">
      <span className="card-surface flex size-28 items-center justify-center rounded-3xl bg-card">
        <Spinner className="size-14 text-primary" />
      </span>
    </div>
  );
}
