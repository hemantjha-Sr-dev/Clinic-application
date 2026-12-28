"use client";

import { useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** Each id matches a [data-theme] block in globals.css, which holds the colours. */
const themes = [
  { id: "teal", label: "Clinical Teal" },
  { id: "ocean", label: "Ocean Blue" },
  { id: "indigo", label: "Royal Indigo" },
  { id: "green", label: "Healing Green" },
  { id: "lavender", label: "Calm Lavender" },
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

const useTheme = () => useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme ?? "teal", () => "teal");

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// data-theme on the swatch itself makes it take that theme's colours
const Swatch = ({ id }: { id: string }) => <span aria-hidden data-theme={id} className="shine size-5 shrink-0 rounded-full" />;

/** Header button that opens the list of colour themes. */
export function ThemeMenu() {
  const theme = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Change colour theme" title="Theme" className={cn("flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-sidebar-foreground transition-colors hover:bg-soft hover:text-primary", focus)}>
        <Palette aria-hidden className="size-[18px]" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {themes.map((t) => (
          <DropdownMenuItem key={t.id} className="min-h-10 gap-3" onClick={() => setTheme(t.id)}>
            <Swatch id={t.id} />
            <span className="flex-1 font-medium">{t.label}</span>
            {theme === t.id && <><Check aria-hidden className="size-4 text-primary" /><span className="sr-only">selected</span></>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Inline choice, for phones where there is no top bar. */
export function ThemeChips() {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Colour theme" className="flex flex-wrap gap-2">
      {themes.map((t) => (
        <button
          key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}
          className={cn("flex h-11 items-center gap-2 rounded-full border bg-card px-3 text-sm font-medium", focus, theme === t.id && "border-primary bg-soft ring-1 ring-primary")}
        >
          <Swatch id={t.id} /> {t.label}
        </button>
      ))}
    </div>
  );
}
