"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const themes = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
] as const;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function setTheme(id: string) {
  document.documentElement.dataset.theme = id;
  try { localStorage.setItem("theme", id); } catch {} // private mode: the choice lasts until reload
  listeners.forEach((l) => l());
}

const useTheme = () => useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark" ? "dark" : "light", () => "light");

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Header button that switches between light and dark. */
export function ThemeMenu() {
  const dark = useTheme() === "dark";
  const label = dark ? "Switch to light theme" : "Switch to dark theme";
  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" aria-label={label} title={label} onClick={() => setTheme(dark ? "light" : "dark")} className={cn("flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-sidebar-foreground transition-colors hover:bg-soft hover:text-primary", focus)}>
      <Icon aria-hidden className="size-[18px]" />
    </button>
  );
}

/** Inline choice, for phones where there is no top bar. */
export function ThemeChips() {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
      {themes.map(({ id, label, Icon }) => (
        <button
          key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)}
          className={cn("flex h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium", focus, theme === id && "border-primary bg-soft ring-1 ring-primary")}
        >
          <Icon aria-hidden className="size-4" /> {label}
        </button>
      ))}
    </div>
  );
}
