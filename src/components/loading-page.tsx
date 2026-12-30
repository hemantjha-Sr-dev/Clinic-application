import { AppShell } from "@/components/app-shell";
import { pageContent } from "@/components/page-shell";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className: string }) {
  return <div className={cn("shimmer rounded-xl", className)} />;
}

export function LoadingPage({ active, label, children }: { active: string; label: string; children: React.ReactNode }) {
  return (
    <AppShell active={active}>
      <main aria-busy className={cn(pageContent, "pb-28 md:pb-6")}>
        <span className="sr-only">{label}</span>
        <Skeleton className="h-11 w-48" />
        {children}
      </main>
    </AppShell>
  );
}
