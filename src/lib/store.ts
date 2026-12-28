"use client";

import { useSyncExternalStore } from "react";

/**
 * Sample data shared by all pages and tabs of one browser, kept in localStorage under `key`.
 * Replace with Supabase to share it between devices.
 */
export function createStore<T>(key: string, initial: T) {
  let state = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());
  const read = () => {
    try {
      const saved = localStorage.getItem(key);
      state = saved ? (JSON.parse(saved) as T) : initial;
    } catch {} // storage blocked: the data lasts until reload
  };
  const get = () => {
    if (!loaded && typeof window !== "undefined") {
      loaded = true;
      read();
    }
    return state;
  };
  // another tab changed the data
  const onStorage = (e: StorageEvent) => {
    if (e.key !== key) return;
    read();
    notify();
  };
  return {
    get,
    getInitial: () => initial,
    set: (update: (s: T) => T) => {
      state = update(get());
      try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
      notify();
    },
    subscribe: (listener: () => void) => {
      if (!listeners.size) {
        window.addEventListener("storage", onStorage);
        if (loaded) read(); // catch up on changes made while nothing was listening
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener("storage", onStorage);
      };
    },
  };
}

export function useStore<T>(store: ReturnType<typeof createStore<T>>) {
  return useSyncExternalStore(store.subscribe, store.get, store.getInitial);
}
