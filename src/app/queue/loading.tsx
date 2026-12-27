import { AppShell } from "@/components/app-shell";

const block = "rounded-xl bg-muted-foreground/15 motion-safe:animate-pulse";

export default function QueueLoading() {
  return (
    <AppShell active="/queue">
      <main aria-busy className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 pb-28 md:p-6">
        <span className="sr-only">Loading queue</span>
        <div className={`${block} h-11 w-40`} />
        <div className="grid grid-cols-3 gap-2 md:gap-4">
          {[1, 2, 3].map((i) => <div key={i} className={`${block} h-11`} />)}
        </div>
        <div className={`${block} h-36`} />
        {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className={`${block} h-[52px]`} />)}
      </main>
    </AppShell>
  );
}
