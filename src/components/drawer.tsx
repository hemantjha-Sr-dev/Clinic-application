import { useLoading } from "@/components/global-loader";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { focus, outlineButton, primaryButton } from "./controls";

/** A selectable card or chip inside a drawer. */
export const choice = (selected: boolean) =>
  cn("border transition-all duration-150", focus,
    selected ? "shine border-transparent text-hero-foreground" : "bg-card hover:border-mid hover:bg-soft/60");

/** Right side panel with a titled header. Put DrawerBody and DrawerFooter inside. */
export function Drawer({ open, onClose, icon: Icon, title, description, initialFocus, children }: {
  open: boolean; onClose: () => void; icon: React.ComponentType<{ className?: string }>;
  title: string; description: string; initialFocus?: React.RefObject<HTMLElement | null>; children: React.ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" initialFocus={initialFocus} className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none data-[side=right]:md:max-w-[460px] [&_[data-slot=sheet-close]]:size-11">
        <SheetHeader className="flex-row items-center gap-3 border-b pr-16">
          <span className="shine flex size-11 shrink-0 items-center justify-center rounded-xl text-hero-foreground">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <SheetTitle className="text-lg font-semibold tracking-tight">{title}</SheetTitle>
            <SheetDescription className="text-[13px]">{description}</SheetDescription>
          </div>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function DrawerBody({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-background p-4">{children}</div>;
}

export function DrawerSection({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="rounded-card border bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{title}</h3>
        {hint}
      </div>
      {children}
    </section>
  );
}

/** Summary of the choice, then Cancel and the submit button. */
export function DrawerFooter({ submit, onCancel, busy, children }: { submit: string; onCancel: () => void; busy?: boolean; children: React.ReactNode }) {
  useLoading(busy);
  return (
    <footer className="flex flex-col gap-3 border-t bg-card p-4">
      {children}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className={outlineButton}>Cancel</button>
        <button type="submit" disabled={busy} aria-busy={busy} className={cn(primaryButton, "flex-1 disabled:opacity-70")}>{submit}</button>
      </div>
    </footer>
  );
}
