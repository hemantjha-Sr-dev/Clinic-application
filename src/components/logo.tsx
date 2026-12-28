import { useId } from "react";
import { cn } from "@/lib/utils";

/** A queue ring with the next token in its gap, around a medical cross. Keep in step with app/icon.svg and public/icon-*.png. */
export function Logo({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 32 32" role="img" aria-label="Clinic Queue" className={cn("size-10", className)}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--hero-from)" />
        <stop offset="1" stopColor="var(--hero-to)" />
      </linearGradient>
      <rect width="32" height="32" rx="9" fill={`url(#${id})`} />
      <g fill="none" strokeLinecap="round" className="stroke-hero-foreground">
        <circle cx="16" cy="16" r="9" strokeWidth="3" strokeDasharray="42.4 14.2" transform="rotate(90 16 16)" />
        <circle cx="22.4" cy="22.4" r="2.4" className="fill-hero-foreground" stroke="none" />
        <path strokeWidth="2.8" d="M16 12.5v7M12.5 16h7" />
      </g>
    </svg>
  );
}
