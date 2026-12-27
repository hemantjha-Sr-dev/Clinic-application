import { EllipsisVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("min-w-0 card-surface rounded-card bg-card p-4 md:p-6", className)} {...props} />;
}

export function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold text-foreground", className)}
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

export function NextPatients({ patients }: {
  patients: { id?: string; token: number; name: string; note: string; meta?: React.ReactNode }[];
}) {
  return (
    <ul className="flex flex-col gap-4">
      {patients.map((p) => (
        <li key={p.id ?? p.token} className="flex items-center gap-3">
          <Initials name={p.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{p.name}</p>
            <p className="truncate text-sm text-muted-foreground">Token {p.token} · {p.note}</p>
          </div>
          {p.meta ?? (
            <button type="button" aria-label={`Options for ${p.name}`} className="p-1 text-muted-foreground">
              <EllipsisVertical className="size-5" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
