import { doctors } from "@/components/dashboard/data";
import { createStore } from "@/lib/store";

export type Entry = {
  token: number; name: string; note: string;
  status: "waiting" | "serving" | "done" | "skipped"; emergency?: boolean;
};

// Sample queues built from the dashboard data.
export const queueStore = createStore<Record<string, Entry[]>>(
  "cq-queue",
  Object.fromEntries(
    doctors.map((d) => [
      d.id,
      [
        { token: d.serving - 1, name: "Vikram Sethi", note: "Follow-up", status: "done" },
        { token: d.serving, name: "Anita Bose", note: "Check-up", status: "serving" },
        ...d.next.map((p) => ({ ...p, status: "waiting" as const })),
      ] satisfies Entry[],
    ]),
  ),
);

/** Adds a waiting patient and returns the new token number. */
export function addToQueue(doctorId: string, name: string, note: string) {
  const token = Math.max(0, ...queueStore.get()[doctorId].map((e) => e.token)) + 1;
  queueStore.set((q) => ({ ...q, [doctorId]: [...q[doctorId], { token, name, note, status: "waiting" }] }));
  return token;
}

/** Waiting patients: emergencies first, then by token number. */
export const byPriority = (a: Entry, b: Entry) => Number(!!b.emergency) - Number(!!a.emergency) || a.token - b.token;
export const waitingIn = (queue: Entry[]) => queue.filter((e) => e.status === "waiting").sort(byPriority);

/** Finishes the current patient and calls the next waiting one. */
export function callNext(doctorId: string) {
  queueStore.set((q) => {
    const next = waitingIn(q[doctorId])[0];
    return {
      ...q,
      [doctorId]: q[doctorId].map((e) =>
        e.status === "serving" ? { ...e, status: "done" } : e === next ? { ...e, status: "serving" } : e,
      ),
    };
  });
}
