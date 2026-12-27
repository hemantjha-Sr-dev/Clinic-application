import { cn } from "@/lib/utils";

/** Queue ticket with a medical cross. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" role="img" aria-label="Clinic Queue" className={cn("size-10", className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path className="fill-primary-foreground" d="M7 9h18v4.5a2.5 2.5 0 0 0 0 5V23H7v-4.5a2.5 2.5 0 0 0 0-5z" />
      <path className="stroke-primary" strokeWidth="2.4" d="M16 12v8M12 16h8" />
    </svg>
  );
}
