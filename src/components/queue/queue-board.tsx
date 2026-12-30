"use client";

import { useCallback, useEffect, useState } from "react";
import { Ellipsis, Plus, RotateCcw, Siren, SkipForward } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useClinic } from "@/components/clinic-context";
import { focus, outlineButton, primaryButton, Tabs } from "@/components/controls";
import { Initials, Panel } from "@/components/dashboard/parts";
import { PageHeader, pageContent } from "@/components/page-shell";
import { Toast } from "@/components/toast";
import { useAction } from "@/components/use-action";
import { useHashAction } from "@/components/use-hash-action";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { byPriority } from "@/lib/queue";
import { cn } from "@/lib/utils";
import { callNext, recall, undoCall, updateToken } from "@/server/actions";
import Link from "next/link";
import { AddTokenDrawer } from "./add-token-drawer";

const WAIT_WARNING_MINUTES = 30;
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
  const { doctors, clinic } = useClinic();
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [tab, setTab] = useState<"waiting" | "done" | "skipped">("waiting");
  const [adding, setAdding] = useState(false);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [called, setCalled] = useState<number | null>(null);
  const { run, busy, toast, setToast, closeToast } = useAction();

  const openDrawer = useCallback(() => setAdding(true), []);

  useHashAction("#add", openDrawer);
  // /queue#<doctor id> opens that doctor's queue
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!doctors.some((d) => d.id === id)) return;
    const frame = requestAnimationFrame(() => {
      setDoctorId(id);
      history.replaceState(null, "", location.pathname);
    });
    return () => cancelAnimationFrame(frame);
  }, [doctors]);

  const doctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];
  const serving = doctor?.current;
  const waiting = doctor?.waiting ?? [];
  const next = waiting[0];
  const lists = {
    waiting,
    done: (doctor?.entries ?? []).filter((e) => e.status === "done").sort(byPriority),
    skipped: (doctor?.entries ?? []).filter((e) => e.status === "skipped").sort(byPriority),
  };
  const rows = lists[tab];
  const tabs = [
    { value: "waiting", label: `Waiting ${lists.waiting.length}` },
    { value: "done", label: `Done ${lists.done.length}` },
    { value: "skipped", label: `Skipped ${lists.skipped.length}` },
  ] as const;

  const patch = (id: string, change: Parameters<typeof updateToken>[1]) => run(() => updateToken(id, change).then(() => ({})));
  const selectDoctor = (id: string) => {
    setDoctorId(id);
    setCalled(null);
  };

  /** Collapses the row first, then moves the queue on and offers Undo. */
  const call = () => {
    if (!next || leaving !== null || busy) return;
    const finish = async () => {
      const result = await run(() => callNext(doctor.id));
      setLeaving(null);
      if (!("calledId" in result) || !result.calledId) return;
      const { calledId, previousId, token } = result;
      setCalled(token ?? null);
      setToast({
        message: `Token ${token} called`,
        undo: () => {
          setCalled(null);
          run(() => undoCall(calledId, previousId));
        },
      });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void finish();
    setLeaving(next.token);
    setTimeout(finish, 250);
  };

  const callAgain = async () => {
    if (!serving) return;
    const result = await run(() => recall(serving.id));
    if (!result.error) setToast({ message: `Token ${serving.token} recalled` });
  };

  if (!doctor) {
    return (
      <AppShell active="/queue">
        <main className={cn(pageContent, "pb-28 md:pb-6")}>
          <PageHeader title="Queue" />
          <Panel className="flex flex-col items-center gap-4 py-10">
            <p className="font-semibold">Add a doctor to start a queue</p>
            <Link href="/doctors" className={outlineButton}><Plus className="size-[18px]" /> Add doctor</Link>
          </Panel>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell active="/queue" onAdd={openDrawer}>
      <main className={cn(pageContent, "pb-28 md:pb-6 xl:h-[calc(100dvh-7rem)] xl:overflow-hidden xl:py-3 xl:*:shrink-0")}>
        <PageHeader
          title="Queue"
          wideActions
          actions={<button type="button" onClick={openDrawer} className={outlineButton}><Plus className="size-[18px]" /> Add token</button>}
        />

        <div role="group" aria-label="Doctor" className="grid grid-cols-3 gap-2 max-md:-mx-4 max-md:flex max-md:overflow-x-auto max-md:px-4 max-md:pb-1 max-md:[scrollbar-width:none] md:gap-4">
          {doctors.map((d) => (
            <button
              key={d.id} type="button" aria-pressed={d.id === doctor.id} onClick={() => selectDoctor(d.id)}
              className={cn(
                "card-surface flex min-h-11 min-w-0 flex-col max-md:shrink-0 max-md:flex-row max-md:items-center max-md:gap-2.5 max-md:rounded-full max-md:py-1.5 max-md:pr-4 max-md:pl-1.5 justify-center rounded-xl bg-card px-3 py-1 text-left text-sm hover:bg-soft md:h-11 md:flex-row md:items-center md:justify-start md:gap-1 md:px-2 md:py-0 md:text-[13px] lg:px-3 lg:text-sm",
                focus, d.id === doctor.id && "border-primary bg-soft ring-1 ring-primary",
              )}
            >
              <Initials name={d.name} className="size-9 text-xs md:hidden" />
              <span className="min-w-0 md:contents">
              <span className="block truncate font-bold md:shrink-0">{d.name}</span>
              <span className="block truncate text-muted-foreground max-md:text-xs"><span className="hidden md:inline">· </span><span className="md:hidden">{/^\d+$/.test(d.room) ? "Room " : ""}</span>{d.room}<span className="md:hidden"> · {d.waiting.length} waiting</span></span>
              <span className="truncate font-semibold max-md:hidden">
                <span className="hidden md:inline">· </span>{d.waiting.length}
                <span className="md:sr-only lg:not-sr-only"> waiting</span>
              </span>
              </span>
            </button>
          ))}
          <Link href="/doctors#add" className={cn("flex shrink-0 items-center gap-1.5 rounded-full border-2 border-dashed border-input px-4 py-2 text-sm font-bold whitespace-nowrap text-primary md:hidden", focus)}>
            <Plus aria-hidden className="size-4" /> Add doctor
          </Link>
        </div>

        {/* phones: a short card, so the waiting list is on screen too */}
        <section aria-label="Now serving" className="card-surface flex flex-col gap-3 rounded-3xl bg-card p-4 md:hidden">
          <div aria-live="polite" className="flex items-center gap-4">
            <p className="shine flex h-20 min-w-20 shrink-0 items-center justify-center rounded-2xl px-2 text-4xl font-extrabold tabular-nums text-hero-foreground">
              <span className="sr-only">Token </span>{serving?.token ?? "–"}
            </p>
            <div className="min-w-0">
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Now serving</h2>
              <p className="truncate text-lg leading-6 font-bold">{serving?.name ?? "No one yet"}</p>
              <p className="truncate text-[13px] text-muted-foreground">{serving ? serving.note : `${doctor.name} is free`}</p>
            </div>
          </div>
          {next && (
            <p className="flex items-center gap-2 rounded-2xl bg-soft/60 px-3 py-2 text-sm">
              <span className="shrink-0 text-muted-foreground">Next</span>
              <span className="min-w-0 flex-1 truncate font-bold">{next.token} · {next.name}</span>
              {next.emergency && <EmergencyBadge />}
            </p>
          )}
          <button type="button" disabled={!next || leaving !== null || busy} onClick={call} className={cn(primaryButton, "h-13 text-base")}>
            {next ? `Call token ${next.token}` : "No one is waiting"}
          </button>
          {serving && (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={callAgain} className={outlineButton}>
                <RotateCcw aria-hidden className="size-4" /> Recall
              </button>
              <button type="button" onClick={() => patch(serving.id, { status: "skipped" })} className={outlineButton}>
                <SkipForward aria-hidden className="size-4" /> Skip
              </button>
            </div>
          )}
        </section>

        <section className="grid gap-4 rounded-card bg-hero-to px-6 py-5 text-hero-foreground max-md:hidden md:max-h-[150px] md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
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
            <div className="min-w-0 lg:w-72">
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
                type="button" disabled={!next || leaving !== null || busy} onClick={call}
                className={cn("h-11 flex-1 rounded-full bg-card px-4 text-[15px] font-bold whitespace-nowrap text-hero-to hover:bg-secondary disabled:opacity-60 md:flex-none", heroFocus)}
              >
                {next ? `Call token ${next.token}` : "Call next"}
              </button>
              <button type="button" disabled={!serving} title="Call the current token again" onClick={callAgain} className={quiet}>
                Recall
              </button>
              <button type="button" disabled={!serving} title="Skip the current token" onClick={() => serving && patch(serving.id, { status: "skipped" })} className={quiet}>
                Skip
              </button>
            </div>
          </div>
        </section>

        <Panel className="flex flex-col gap-2 p-2 md:p-4 xl:min-h-0 xl:!shrink xl:grow xl:py-3">
          <Tabs compact label="Queue status" options={tabs} value={tab} onChange={setTab} />
          {!rows.length && (
            tab === "waiting" ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <p className="font-semibold">No patients waiting</p>
                <button type="button" onClick={openDrawer} className={outlineButton}>
                  <Plus className="size-[18px]" /> Add token
                </button>
              </div>
            ) : <p className="py-8 text-center text-sm text-muted-foreground">No {tab} tokens.</p>
          )}
          {rows.length > 0 && (
            <div aria-hidden className="hidden items-center gap-4 border-b px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase md:flex">
              <span className="w-9 text-center">Token</span><span className="flex-1">Patient</span>
              {tab === "waiting" && <span>Wait</span>}
              {tab !== "done" && <span className="w-11 text-center">More</span>}
            </div>
          )}
          <ul className="flex flex-col gap-1.5 xl:min-h-0 xl:snap-y xl:overflow-y-auto">
            {rows.map((e, i) => {
              const urgent = tab === "waiting" && e.emergency;
              const wait = (i + 1) * clinic.minutesPerPatient;
              return (
                <li
                  key={e.id}
                  className={cn(
                    "flex h-13 shrink-0 snap-end items-center xl:h-12 gap-2 overflow-hidden rounded-xl px-2 motion-safe:transition-[height,opacity] motion-safe:duration-[250ms] md:gap-4",
                    urgent ? "bg-destructive/10" : "bg-soft/40 hover:bg-soft",
                    tab === "waiting" && leaving === e.token ? "h-0 opacity-0" : "max-md:h-16 max-md:rounded-2xl",
                  )}
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold tabular-nums", urgent ? "bg-destructive text-destructive-foreground" : "bg-card text-primary shadow-xs")}>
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
                              <DropdownMenuItem className="min-h-11" onClick={() => patch(e.id, { emergency: true })}>
                                <Siren /> Mark urgent
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="min-h-11" onClick={() => patch(e.id, { status: "skipped" })}>
                              <SkipForward /> Skip
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <DropdownMenuItem className="min-h-11" onClick={() => patch(e.id, { status: "waiting" })}>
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
        open={adding} onOpenChange={setAdding} doctorId={doctor.id}
        onAdded={(id) => { selectDoctor(id); setTab("waiting"); setToast({ message: "Token added" }); }}
      />
    </AppShell>
  );
}
