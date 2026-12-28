import { useId } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const button = cn("flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 md:h-10", focus);
export const primaryButton = cn(button, "shine text-hero-foreground hover:brightness-110");
export const outlineButton = cn(button, "border border-input bg-card hover:border-mid hover:bg-soft");

const control = "w-full min-w-0 rounded-xl border border-input bg-card px-4 py-3";

export function SearchInput({ label, value, onChange, className }: {
  label: string; value: string; onChange: (value: string) => void; className?: string;
}) {
  return (
    <label className={cn("group flex h-11 min-w-48 items-center gap-2 rounded-full border border-transparent bg-soft/60 pr-4 pl-1.5 transition-all duration-200 hover:bg-soft focus-within:border-primary focus-within:bg-card focus-within:shadow-[0_0_0_4px_var(--soft)] md:h-10 xl:max-w-md", className)}>
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-xs group-focus-within:shine group-focus-within:text-hero-foreground md:size-7">
        <Search className="size-4" />
      </span>
      <input
        type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </label>
  );
}

export function Field({ label, error, className, ...props }: React.ComponentProps<"input"> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-medium", className)}>
      <label htmlFor={id}>{label}</label>
      <input id={id} className={cn(control, "text-base font-normal")} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error && <span id={`${id}-error`} className="text-destructive">{error}</span>}
    </div>
  );
}

export function SelectField({ label, children, ...props }: React.ComponentProps<"select"> & { label: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
      {label}
      <select className={cn(control, "text-base font-normal")} {...props}>{children}</select>
    </label>
  );
}

export function Tabs<T extends string>({ label, options, value, onChange, compact }: {
  label: string; options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void;
  /** Auto width, left aligned; 36px high on desktop. */
  compact?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-1 rounded-full bg-muted p-1", compact && "w-fit max-w-full md:p-0")}>
      {options.map((o) => (
        <button
          key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cn(
            "min-w-0 flex-1 truncate rounded-full px-2 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
            compact && "h-11 flex-none px-4 py-0 md:h-9",
            o.value === value && "bg-card font-semibold text-foreground shadow-sm",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
