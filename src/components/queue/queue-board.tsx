"use client";

import { useCallback, useState } from "react";
import { Ellipsis, Plus, RotateCcw, Siren, SkipForward } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { TODAY } from "@/components/appointments/store";
import { Tabs } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Panel } from "@/components/dashboard/parts";
import { Toast, type ToastData } from "@/components/toast";
import { useHashAction } from "@/components/use-hash-action";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AddTokenDrawer } from "./add-token-drawer";
import { byPriority, callNext, type Entry, queueStore, waitingIn } from "./store";

const MINUTES_PER_PATIENT = 6;
const date = new Date(`${TODAY}T00:00:00Z`).toLocaleDateString("en-GB", {
  weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
const WAIT_WARNING_MINUTES = 30;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const heroFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-foreground";
const quiet = cn("h-11 rounded-full px-3 text-[15px] font-semibold hover:bg-hero-panel disabled:opacity-50", heroFocus);

function EmergencyBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-destructive px-2 text-xs leading-4 font-bold text-destructive-foreground">
      <Siren className="size-3" /> Emergency
    </span>
  );
}

export function QueueBoard() {
  const [doctorId, setDoctorId] = useState(doctors[0].id);
  const [tab, setTab] = useState<"waiting" | "done" | "skipped">("waiting");
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<ToastData>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [called, setCalled] = useState<number | null>(null);
  const queues = useStore(queueStore);

  const openDrawer = useCallback(() => setAdding(true), []);
  const closeToast = useCallback(() => setToast(null), []);


  useHashAction("#add", openDrawer);

  const queue = queues[doctorId];
  const serving = queue.find((e) => e.status === "serving");
  const waiting = waitingIn(queue);
  const next = waiting[0];
  const lists = {
    waiting,
    done: queue.filter((e) => e.status === "done").sort(byPriority),
    skipped: queue.filter((e) => e.status === "skipped").sort(byPriority),
  };
  const rows = lists[tab];
  const tabs = [
    { value: "waiting", label: `Waiting ${lists.waiting.length}` },
    { value: "done", label: `Done ${lists.done.length}` },
    { value: "skipped", label: `Skipped ${lists.skipped.length}` },
  ] as const;

  const patch = (token: number, change: Partial<Entry>) =>
    queueStore.set((q) => ({ ...q, [doctorId]: q[doctorId].map((e) => (e.token === token ? { ...e, ...change } : e)) }));
  const selectDoctor = (id: string) => {
    setDoctorId(id);
    setCalled(null);
  };

  /** Collapses the row first, then moves the queue on and offers Undo. */
  const call = () => {
    if (!next || leaving !== null) return;
    const id = doctorId;
    const token = next.token;
    const previous = serving?.token;
    const finish = () => {
      callNext(id);
      setLeaving(null);
      setCalled(token);
      setToast({
        message: `Token ${token} called`,
        undo: () => {
          setCalled(null);
          queueStore.set((q) =>
            // skip if the queue has moved on since this call
            q[id].some((e) => e.token === token && e.status === "serving")
              ? { ...q, [id]: q[id].map((e) => (e.token === token ? { ...e, status: "waiting" } : e.token === previous ? { ...e, status: "serving" } : e)) }
              : q,
          );
        },
      });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setLeaving(token);
    setTimeout(finish, 250);
  };

  return (
    <AppShell active="/queue" onAdd={() => setAdding(true)}>
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-4 pb-28 md:p-6">
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[22px] leading-7 font-black">Queue</h1>
            <p className="text-[13px] leading-4 text-muted-foreground">{date}</p>
          </div>
          <button type="button" onClick={() => setAdding(true)} className={cn("card-surface flex h-11 shrink-0 items-center gap-2 rounded-full bg-card px-4 text-sm font-bold hover:bg-soft md:h-10", focus)}>
            <Plus className="size-[18px]" /> Add token
          </button>
        </header>

        <div role="group" aria-label="Doctor" className="grid grid-cols-3 gap-2 md:gap-4">
          {doctors.map((d) => (
            <button
              key={d.id} type="button" aria-pressed={d.id === doctorId} onClick={() => selectDoctor(d.id)}
              className={cn(
                "card-surface flex min-h-11 min-w-0 flex-col justify-center rounded-xl bg-card px-3 py-1 text-left text-sm hover:bg-soft md:h-11 md:flex-row md:items-center md:justify-start md:gap-1 md:px-2 md:py-0 md:text-[13px] lg:px-3 lg:text-sm",
                focus, d.id === doctorId && "border-primary bg-soft ring-1 ring-primary",
              )}
            >
              <span className="truncate font-bold md:shrink-0">{d.name}</span>
              <span className="truncate text-muted-foreground"><span className="hidden md:inline">· </span>{d.room}</span>
              <span className="truncate font-semibold">
                <span className="hidden md:inline">· </span>{waitingIn(queues[d.id]).length}
                <span className="md:sr-only lg:not-sr-only"> waiting</span>
              </span>
            </button>
          ))}
        </div>

        <section className="grid gap-4 rounded-card bg-hero-to px-6 py-5 text-hero-foreground md:max-h-[150px] md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div aria-live="polite" className="min-w-0">
            <h2 className="text-[13px] font-semibold">Now serving</h2>
            <div className="mt-1 flex items-center gap-4">
              <p className="overflow-hidden text-[48px] leading-[56px] font-bold tabular-nums">
                <span className="sr-only">Token </span>
                <span key={serving?.token ?? "none"} className={cn("block", serving && serving.token === called && "motion-safe:animate-token-in")}>
                  {serving?.token ?? "–"}
                </span>
              </p>
              <div className="min-w-0">
                <p className="truncate text-base font-bold">{serving?.name ?? "No one yet"}</p>
                {serving && <p className="truncate text-[13px]">{serving.note}</p>}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2 border-t border-hero-foreground/20 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-4 lg:flex-row lg:items-center lg:gap-6 lg:pl-6">
            <div className="min-w-0 lg:w-56">
              <h2 className="text-[13px] font-semibold">Up next</h2>
              {next ? (
                <>
                  <p className="flex items-baseline gap-2">
                    <span className="text-xl font-bold tabular-nums"><span className="sr-only">Token </span>{next.token}</span>
                    <span className="truncate text-base font-bold">{next.name}</span>
                    {next.emergency && <span className="self-center"><EmergencyBadge /></span>}
                  </p>
                  <p className="hidden truncate text-[13px] lg:block">{next.note}</p>
                </>
              ) : <p className="text-base font-bold">No one is waiting</p>}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button" disabled={!next || leaving !== null} onClick={call}
                className={cn("h-11 flex-1 rounded-full bg-card px-4 text-[15px] font-bold whitespace-nowrap text-hero-to hover:bg-secondary disabled:opacity-60 md:flex-none", heroFocus)}
              >
                {next ? `Call token ${next.token}` : "Call next"}
              </button>
              <button type="button" disabled={!serving} title="Call the current token again" onClick={() => setToast({ message: `Token ${serving?.token} recalled` })} className={quiet}>
                Recall
              </button>
              <button type="button" disabled={!serving} title="Skip the current token" onClick={() => serving && patch(serving.token, { status: "skipped" })} className={quiet}>
                Skip
              </button>
            </div>
          </div>
        </section>

        <Panel className="flex flex-col gap-2 p-2 md:p-4">
          <Tabs compact label="Queue status" options={tabs} value={tab} onChange={setTab} />
          {!rows.length && (
            tab === "waiting" ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="font-semibold">No patients waiting</p>
                <button type="button" onClick={() => setAdding(true)} className={cn("flex h-11 items-center gap-2 rounded-full border border-input bg-card px-4 text-sm font-bold hover:bg-soft md:h-10", focus)}>
                  <Plus className="size-[18px]" /> Add token
                </button>
              </div>
            ) : <p className="py-8 text-center text-sm text-muted-foreground">No {tab} tokens.</p>
          )}
          <ul className="flex flex-col divide-y">
            {rows.map((e, i) => {
              const urgent = tab === "waiting" && e.emergency;
              const wait = (i + 1) * MINUTES_PER_PATIENT;
              return (
                <li
                  key={e.token}
                  className={cn(
                    "flex h-[52px] shrink-0 items-center gap-2 overflow-hidden px-2 motion-safe:transition-[height,opacity] motion-safe:duration-[250ms] md:gap-4",
                    urgent ? "rounded-lg bg-destructive/10" : "hover:bg-muted/60",
                    tab === "waiting" && leaving === e.token && "h-0 opacity-0",
                  )}
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold tabular-nums", urgent ? "bg-destructive text-destructive-foreground" : "bg-soft")}>
                    {e.token}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-3">
                    <p className="truncate text-[15px] leading-5 font-semibold">{e.name}</p>
                    <p className="flex min-w-0 items-center gap-2 text-[13px] leading-4 text-muted-foreground">
                      <span className="truncate">{e.note}</span>
                      {urgent && <EmergencyBadge />}
                    </p>
                  </div>
                  {tab === "waiting" && (
                    <p className={cn("shrink-0 text-[13px] font-bold tabular-nums", wait > WAIT_WARNING_MINUTES && "rounded-full bg-warning-soft px-2 text-warning-foreground")}>
                      <span className="sr-only">Estimated wait </span>~{wait}m
                    </p>
                  )}
                  {tab !== "done" && (
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`Actions for token ${e.token}`} className={cn("flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted focus-visible:-outline-offset-2", focus)}>
                        <Ellipsis className="size-[18px]" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        {tab === "waiting" ? (
                          <>
                            {!e.emergency && (
                              <DropdownMenuItem className="min-h-11" onClick={() => patch(e.token, { emergency: true })}>
                                <Siren /> Mark urgent
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="min-h-11" onClick={() => patch(e.token, { status: "skipped" })}>
                              <SkipForward /> Skip
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <DropdownMenuItem className="min-h-11" onClick={() => patch(e.token, { status: "waiting" })}>
                            <RotateCcw /> Return to queue
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      </main>
      <Toast toast={toast} onClose={closeToast} />
      <AddTokenDrawer
        open={adding} onOpenChange={setAdding} doctorId={doctorId}
        onAdded={(id) => { selectDoctor(id); setTab("waiting"); }}
      />
    </AppShell>
  );
}
