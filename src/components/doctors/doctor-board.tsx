"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, CircleCheck, Clock, DoorOpen, Plus, Trash2, Users } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { focus, outlineButton, primaryButton } from "@/components/controls";
import { Initials, Panel } from "@/components/dashboard/parts";
import { AddTokenDrawer } from "@/components/queue/add-token-drawer";
import { AddDoctor } from "@/components/doctors/add-doctor";
import { Stats } from "@/components/stats";
import { Toast } from "@/components/toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAction } from "@/components/use-action";
import { sumBy } from "@/lib/queue";
import type { Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { callNext, removeDoctor } from "@/server/actions";

export function DoctorBoard() {
  const { doctors } = useClinic();
  const [addFor, setAddFor] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Doctor | null>(null);
  const { run, busy: saving, toast, setToast, closeToast } = useAction();
  const waited = doctors.filter((d) => d.avgWait);

  const waiting = sumBy(doctors, (d) => d.waiting.length);
  const stats = [
    { label: "Doctors on duty", value: doctors.length, icon: Activity },
    { label: "Patients waiting", value: waiting, icon: Users },
    { label: "Seen today", value: sumBy(doctors, (d) => d.done), icon: CircleCheck },
    { label: "Average wait", value: `${waited.length ? Math.round(sumBy(waited, (d) => d.avgWait) / waited.length) : 0}m`, icon: Clock },
  ];

  const call = async (d: Doctor) => {
    const result = await run(() => callNext(d.id));
    if (result.error) return;
    const next = d.waiting[0];
    setToast({ message: next ? `${d.name}: calling token ${next.token}, ${next.name}` : `${d.name}: visit finished` });
  };

  return (
    <>
      <Stats items={stats} />

      <div className="flex justify-end">
        <button type="button" onClick={() => setAdding(true)} className={outlineButton}>
          <Plus className="size-4" /> Add doctor
        </button>
      </div>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:grow xl:min-h-0 xl:!shrink xl:overflow-y-auto">
        {doctors.map((d) => {
          const busy = d.current !== undefined;
          const open = d.waiting.length + (busy ? 1 : 0);
          const percent = d.done + open ? Math.round((d.done / (d.done + open)) * 100) : 0;
          const upNext = d.waiting.slice(0, 3);

          return (
            <li key={d.id} className="min-w-0">
              <Panel className="flex h-full flex-col gap-4 hover:shadow-lg md:p-5">
                <div className="flex items-center gap-3">
                  <Initials name={d.name} className="size-12 text-base" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg leading-6 font-semibold tracking-tight">{d.name}</h2>
                    <p className="flex items-center gap-1 text-[13px] text-muted-foreground">
                      <DoorOpen aria-hidden className="size-3.5" /> {d.room}
                    </p>
                  </div>
                  <span className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", busy ? "bg-success-soft" : "bg-muted text-muted-foreground")}>
                    <span aria-hidden className={cn("size-1.5 rounded-full", busy ? "bg-success" : "bg-muted-foreground")} />
                    {busy ? "In consultation" : "Available"}
                  </span>
                  <button type="button" onClick={() => setRemoving(d)} aria-label={`Remove ${d.name}`} className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive", focus)}>
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </div>

                <div aria-live="polite" className="flex items-center gap-4 rounded-2xl shine px-4 py-3 text-hero-foreground">
                  <p className="min-w-12 text-4xl font-bold tracking-tight">
                    <span className="sr-only">Current token </span>{d.current?.token ?? "–"}
                  </p>
                  <div className="min-w-0 border-l border-hero-foreground/25 pl-4">
                    <p className="text-xs">Now serving</p>
                    <p className="truncate font-semibold">{d.current?.name ?? "No patient"}</p>
                    {d.current && <p className="truncate text-xs">{d.current.note}</p>}
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <div className="mb-1 flex justify-between text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    <h3>Up next</h3>
                    <span>{d.waiting.length} waiting</span>
                  </div>
                  {upNext.length ? (
                    <ol className="flex flex-1 flex-col gap-1.5">
                      {upNext.map((e) => (
                        <li key={e.id} className="flex max-h-16 min-h-10 flex-1 items-center gap-3 rounded-xl bg-soft/40 px-2 text-sm">
                          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold", e.emergency ? "bg-destructive text-destructive-foreground" : "bg-soft text-primary")}>
                            {e.token}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-medium">{e.name}</span>
                          <span className={cn("max-w-28 shrink-0 truncate text-xs", e.emergency ? "font-semibold text-destructive" : "text-muted-foreground")}>
                            {e.emergency ? "Emergency" : e.note}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : <p className="py-3 text-sm text-muted-foreground">No one is waiting.</p>}
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                    <span>{d.done} seen · avg wait {d.avgWait}m</span>
                    <span className="font-semibold text-foreground">{percent}%</span>
                  </div>
                  <div role="progressbar" aria-label={`${d.name}: patients seen`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button type="button" onClick={() => call(d)} disabled={!open || saving} className={primaryButton}>
                    {d.waiting.length ? `Call token ${d.waiting[0].token}` : busy ? "Finish visit" : "No one to call"}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setAddFor(d.id)} className={outlineButton}>
                      <Plus className="size-4" /> Add token
                    </button>
                    <Link href={`/queue#${d.id}`} className={outlineButton}>
                      Open queue
                    </Link>
                  </div>
                </div>
              </Panel>
            </li>
          );
        })}
      </ul>

      <AddTokenDrawer
        open={addFor !== null} onOpenChange={(o) => !o && setAddFor(null)} doctorId={addFor ?? ""}
        onAdded={(id) => setToast({ message: `Token added for ${doctors.find((d) => d.id === id)?.name}` })}
      />
      <AddDoctor open={adding} onClose={() => setAdding(false)} onAdded={() => setToast({ message: "Doctor added" })} />
      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>They will no longer appear in queues or bookings. Past records are kept.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (removing) { const id = removing.id; run(() => removeDoctor(id)); } setRemoving(null); }}>
              Remove doctor
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
