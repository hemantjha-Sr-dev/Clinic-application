"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw, SkipForward, Siren } from "lucide-react";
import { Field, primaryButton, SelectField, softButton, Tabs } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Initials, Panel } from "@/components/dashboard/parts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { addToQueue, type Entry, queueStore } from "./store";

const tabs = [
  { value: "waiting", label: "Waiting" },
  { value: "done", label: "Done" },
  { value: "skipped", label: "Skipped" },
] as const;

/** Emergencies first, then by token number. */
const order = (a: Entry, b: Entry) => Number(!!b.emergency) - Number(!!a.emergency) || a.token - b.token;

export function QueueBoard() {
  const [doctorId, setDoctorId] = useState(doctors[0].id);
  const queues = useStore(queueStore);
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("waiting");

  const queue = queues[doctorId];
  const serving = queue.find((e) => e.status === "serving");
  const waiting = queue.filter((e) => e.status === "waiting").sort(order);
  const rows = queue.filter((e) => e.status === tab).sort(order);

  const save = (next: Entry[]) => queueStore.set((q) => ({ ...q, [doctorId]: next }));
  const patch = (token: number, change: Partial<Entry>) =>
    save(queue.map((e) => (e.token === token ? { ...e, ...change } : e)));

  const callNext = () =>
    save(queue.map((e) =>
      e.status === "serving" ? { ...e, status: "done" }
        : e.token === waiting[0]?.token ? { ...e, status: "serving" }
          : e,
    ));

  const addToken = (form: FormData) => {
    const name = String(form.get("name")).trim();
    if (!name) return;
    addToQueue(doctorId, name, String(form.get("note")).trim() || "Walk-in");
    setTab("waiting");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.1fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-5 lg:order-2">
        <SelectField label="Doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} · {d.room}</option>)}
        </SelectField>

        <section aria-live="polite" className="rounded-card bg-banner p-5 text-banner-foreground">
          <p className="font-medium">Now serving</p>
          <p className="text-4xl font-black">{serving ? `Token ${serving.token}` : "No one"}</p>
          <p className="truncate text-sm">{serving?.name ?? "Call the next patient"}</p>
          <button type="button" onClick={callNext} disabled={!serving && !waiting.length} className={cn(primaryButton, "mt-4 w-full disabled:opacity-50")}>
            Next patient <ArrowRight className="size-5" />
          </button>
        </section>

        <Panel id="add">
          <h2 className="mb-3 text-lg font-bold">Add token</h2>
          <form action={addToken} className="flex flex-col gap-3">
            <Field label="Patient name" name="name" required autoComplete="off" />
            <Field label="Reason (optional)" name="note" autoComplete="off" />
            <button type="submit" className={primaryButton}>Add to queue</button>
          </form>
        </Panel>
      </div>

      <Panel className="flex flex-col gap-4 lg:order-1">
        <Tabs label="Queue status" options={tabs} value={tab} onChange={setTab} />
        {!rows.length && <p className="py-8 text-center text-muted-foreground">No {tab} tokens.</p>}
        <ul className="divide-y">
          {rows.map((e) => (
            <li key={e.token} className="flex flex-wrap items-center gap-3 py-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-soft font-bold">{e.token}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{e.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {e.emergency && <span className="font-semibold text-destructive">Emergency · </span>}
                  {e.note}
                </p>
              </div>
              <Initials name={e.name} className="hidden sm:flex" />
              <div className="flex gap-2 max-sm:w-full max-sm:pl-14">
                {tab === "waiting" && (
                  <>
                    <button type="button" aria-pressed={!!e.emergency} onClick={() => patch(e.token, { emergency: !e.emergency })} className={softButton}>
                      <Siren className="size-4" /> Urgent
                    </button>
                    <button type="button" onClick={() => patch(e.token, { status: "skipped" })} className={softButton}>
                      <SkipForward className="size-4" /> Skip
                    </button>
                  </>
                )}
                {tab === "skipped" && (
                  <button type="button" onClick={() => patch(e.token, { status: "waiting" })} className={softButton}>
                    <RotateCcw className="size-4" /> Return
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
