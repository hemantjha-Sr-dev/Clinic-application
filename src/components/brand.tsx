import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

/** Logo, name and tagline, as on the sign-in page and the staff header. */
export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex shrink-0 items-center gap-3", className)}>
      <Logo className="size-12 -rotate-6 rounded-xl drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--primary)_55%,transparent)]" />
      <div>
        <p className="text-2xl leading-7 font-extrabold tracking-tight whitespace-nowrap">
          Clinic <span className="bg-linear-to-r from-primary via-success to-warning bg-clip-text text-transparent">Queue</span>
        </p>
        <p className="text-xs font-semibold whitespace-nowrap text-muted-foreground">Less waiting, more caring</p>
      </div>
    </div>
  );
}
