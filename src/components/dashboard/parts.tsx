import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("min-w-0 card-surface rounded-card bg-card p-4 transition-shadow duration-200 md:p-6", className)} {...props} />;
}

export function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-soft to-mid/45 text-sm font-semibold text-hero-to dark:text-foreground ring-2 ring-card", className)}
    >
      {name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("")}
    </span>
  );
}

export function Progress({ done, total }: { done: number; total: number }) {
  return (
    <div
      role="progressbar" aria-label="Patients seen" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}
      className="h-2 overflow-hidden rounded-full bg-soft"
    >
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${total ? (done / total) * 100 : 100}%` }}
      />
    </div>
  );
}
