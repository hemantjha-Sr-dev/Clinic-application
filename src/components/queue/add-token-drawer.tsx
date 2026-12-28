"use client";

import { useRef, useState } from "react";
import { Ticket } from "lucide-react";
import { Field } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Initials } from "@/components/dashboard/parts";
import { choice, Drawer, DrawerBody, DrawerFooter, DrawerSection } from "@/components/drawer";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { addToQueue, queueStore, waitingIn } from "./store";

const reasons = ["Check-up", "Follow-up", "Fever", "Cough", "Vaccination"];
function TokenForm({ doctorId, nameRef, onCancel, onAdded }: {
  doctorId: string; nameRef: React.RefObject<HTMLInputElement | null>; onCancel: () => void; onAdded: (doctorId: string) => void;
}) {
  const queues = useStore(queueStore);
  const [doctor, setDoctor] = useState(doctorId);
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  // the same numbering addToQueue uses
  const token = Math.max(0, ...queues[doctor].map((e) => e.token)) + 1;
  const ahead = waitingIn(queues[doctor]).length;
  const selected = doctors.find((d) => d.id === doctor);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Enter the patient's name");
      nameRef.current?.focus();
      return;
    }
    addToQueue(doctor, name.trim(), reason.trim() || "Walk-in");
    onAdded(doctor);
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DrawerBody>
        <DrawerSection title="Patient">
          <div className="flex flex-col gap-3">
            <Field ref={nameRef} label="Patient name" placeholder="Full name" autoComplete="off" value={name} error={error}
              onChange={(e) => { setName(e.target.value); setError(""); }} />
            <Field label="Reason (optional)" placeholder="Walk-in" autoComplete="off" value={reason} onChange={(e) => setReason(e.target.value)} />
            <div role="group" aria-label="Common reasons" className="flex flex-wrap gap-2">
              {reasons.map((r) => (
                <button
                  key={r} type="button" aria-pressed={reason === r} onClick={() => setReason(reason === r ? "" : r)}
                  className={cn("h-11 rounded-full px-3 text-[13px] font-semibold md:h-8", choice(reason === r))}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </DrawerSection>

        <DrawerSection title="Doctor">
          <div className="flex flex-col gap-2">
            {doctors.map((d) => {
              const on = doctor === d.id;
              return (
                <button
                  key={d.id} type="button" aria-pressed={on} onClick={() => setDoctor(d.id)}
                  className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-left", choice(on))}
                >
                  <Initials name={d.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{d.name}</span>
                    <span className={cn("block text-xs", !on && "text-muted-foreground")}>{d.room}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold">{waitingIn(queues[d.id]).length} waiting</span>
                </button>
              );
            })}
          </div>
        </DrawerSection>
      </DrawerBody>

      <DrawerFooter submit="Add to queue" onCancel={onCancel}>
        <div aria-live="polite" className="flex items-center gap-4 rounded-xl bg-soft px-4 py-2">
          <p className="text-3xl font-bold tracking-tight text-primary"><span className="sr-only">Next token </span>{token}</p>
          <p className="min-w-0">
            <span className="block truncate font-semibold">{selected?.name} · {selected?.room}</span>
            <span className="block text-xs text-muted-foreground">{ahead ? `${ahead} waiting ahead` : "No one waiting ahead"}</span>
          </p>
        </div>
      </DrawerFooter>
    </form>
  );
}

export function AddTokenDrawer({ open, onOpenChange, doctorId, onAdded }: {
  open: boolean; onOpenChange: (open: boolean) => void; doctorId: string; onAdded: (doctorId: string) => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);

  return (
    <Drawer
      open={open} onClose={() => onOpenChange(false)} initialFocus={nameRef}
      icon={Ticket} title="Add token" description="The patient joins the end of the waiting list."
    >
      <TokenForm
        doctorId={doctorId} nameRef={nameRef} onCancel={() => onOpenChange(false)}
        onAdded={(id) => { onAdded(id); onOpenChange(false); }}
      />
    </Drawer>
  );
}
