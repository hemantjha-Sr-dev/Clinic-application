import { cn } from "@/lib/utils";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90";
export const softButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70";
const control = "w-full min-w-0 rounded-xl border border-input bg-card px-4 py-3";

export function Field({ label, error, className, ...props }: React.ComponentProps<"input"> & { label: string; error?: string }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-medium", className)}>
      {label}
      <input className={cn(control, "text-base font-normal")} aria-invalid={!!error} {...props} />
      {error && <span className="text-destructive">{error}</span>}
    </label>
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
