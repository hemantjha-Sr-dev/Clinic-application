import { queueStore, waitingIn } from "@/components/queue/store";
import { useStore } from "@/lib/store";
import { doctors } from "./data";

/** Doctor numbers that follow the live queue. */
export function useDoctors() {
  const queues = useStore(queueStore);
  return doctors.map((d) => {
    const queue = queues[d.id];
    // the sample queue starts with one finished entry, already counted in d.done
    const done = d.done + queue.filter((e) => e.status === "done").length - 1;
    const waiting = waitingIn(queue);
    const skipped = d.skipped + queue.filter((e) => e.status === "skipped").length;
    const current = queue.find((e) => e.status === "serving");
    return { ...d, current, serving: current?.token, done, waiting, skipped };
  });
}

/** Adds up one number across all doctors. */
export const sumBy = <T,>(list: T[], value: (item: T) => number) => list.reduce((n, item) => n + value(item), 0);
