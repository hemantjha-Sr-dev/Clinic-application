import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

/** Logo, name and tagline, as on the sign-in page and the staff header. */
export function Brand({ className, plain, solid }: { className?: string; plain?: boolean; solid?: boolean }) {
  return (
    <div className={cn("flex shrink-0 items-center gap-3", className)}>
      <Logo className={cn("size-12 rounded-xl", !plain && "-rotate-6 drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--primary)_55%,transparent)]")} />
      <div>
        <p className="text-2xl leading-7 font-extrabold tracking-tight whitespace-nowrap">
          Clinic <span className={solid ? "text-primary" : "bg-linear-to-r from-primary to-success bg-clip-text text-transparent"}>Queue</span>
        </p>
        <p className="text-xs font-semibold whitespace-nowrap text-muted-foreground">Less waiting, more caring</p>
      </div>
    </div>
  );
}
