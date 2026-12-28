import { Panel } from "@/components/dashboard/parts";
import { cn } from "@/lib/utils";
import { focus } from "./controls";

export type Stat = {
  label: string; value: React.ReactNode; icon: React.ComponentType<{ className?: string }>;
  tone?: string; hint?: string;
  /** Makes the card a toggle button. */
  toggle?: { pressed: boolean; disabled: boolean; onClick: () => void };
};

/** The row of number cards at the top of a page. */
export function Stats({ items }: { items: Stat[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, tone = "bg-soft text-primary", hint, toggle }) => {
        const body = (
          <>
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tone)}>
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl leading-7 font-bold tracking-tight">{value}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {label}{hint && <span className="hidden sm:inline"> · {hint}</span>}
              </span>
            </span>
          </>
        );
        const card = "flex h-full w-full items-center gap-3 text-left md:p-4 xl:py-2.5 short:py-2";
        return (
          <li key={label} className="min-w-0">
            {toggle ? (
              <button
                type="button" aria-pressed={toggle.pressed} disabled={toggle.disabled} onClick={toggle.onClick}
                className={cn("card-surface rounded-card bg-card p-4 transition-all duration-200 enabled:hover:border-warning", card, focus, toggle.pressed && "border-warning ring-1 ring-warning")}
              >
                {body}
              </button>
            ) : <Panel className={card}>{body}</Panel>}
          </li>
        );
      })}
    </ul>
  );
}
