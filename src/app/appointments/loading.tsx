import { AppShell } from "@/components/app-shell";
import { pageContent } from "@/components/page-shell";

const block = "rounded-xl bg-muted-foreground/15 motion-safe:animate-pulse";

export default function AppointmentsLoading() {
  return (
    <AppShell active="/appointments">
      <main aria-busy className={pageContent}>
        <span className="sr-only">Loading appointments</span>
        <div className={`${block} h-11 w-48`} />
        <div className={`${block} h-16`} />
        <div className={`${block} h-4 w-40`} />
        {[1, 2, 3, 4, 5].map((i) => <div key={i} className={`${block} h-14`} />)}
      </main>
    </AppShell>
  );
}
