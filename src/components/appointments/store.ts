import { addToQueue } from "@/components/queue/store";
import { NOW, TODAY } from "@/lib/clock";
import { formatTime } from "@/lib/format";
import { createStore } from "@/lib/store";

export type Appointment = {
  id: number; name: string; phone: string; doctorId: string; date: string; time: string;
  status: "pending" | "confirmed" | "arrived" | "cancelled"; token?: number;
};

export { NOW, TODAY };
/** The 7 bookable days, starting today. */
export const days = Array.from({ length: 7 }, (_, i) =>
  new Date(Date.parse(`${TODAY}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10),
);
export const isOpen = (a: { status: string }) => a.status === "pending" || a.status === "confirmed";

export const statusLabel = { pending: "Unconfirmed", confirmed: "Confirmed", arrived: "Checked in", cancelled: "Cancelled" };

export const appointmentStore = createStore<Appointment[]>("cq-appointments", [
  { id: 1, name: "Pooja Menon", phone: "9800000011", doctorId: "mehta", date: TODAY, time: "10:30", status: "confirmed" },
  { id: 2, name: "Arjun Patel", phone: "9800000012", doctorId: "iyer", date: TODAY, time: "11:00", status: "pending" },
  { id: 3, name: "Fatima Sheikh", phone: "9800000013", doctorId: "khan", date: TODAY, time: "12:15", status: "pending" },
  { id: 4, name: "Rohit Gupta", phone: "9800000014", doctorId: "mehta", date: TODAY, time: "16:00", status: "confirmed" },
  { id: 5, name: "Sneha Kulkarni", phone: "9800000015", doctorId: "iyer", date: "2026-12-28", time: "09:30", status: "confirmed" },
  { id: 6, name: "Manoj Tiwari", phone: "9800000016", doctorId: "khan", date: "2026-12-29", time: "14:00", status: "pending" },
]);

export const byTime = (a: Appointment, b: Appointment) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

const update = (id: number, change: Partial<Appointment>) =>
  appointmentStore.set((list) => list.map((a) => (a.id === id ? { ...a, ...change } : a)));

export const confirm = (id: number) => update(id, { status: "confirmed" });
export const cancel = (id: number) => update(id, { status: "cancelled" });

export function checkIn(a: Appointment) {
  const token = addToQueue(a.doctorId, a.name, `Appointment ${formatTime(a.time)}`);
  update(a.id, { status: "arrived", token });
}

/** Adds a confirmed appointment and returns its id. */
export function book(a: Omit<Appointment, "id" | "status">) {
  const id = Math.max(0, ...appointmentStore.get().map((x) => x.id)) + 1;
  appointmentStore.set((list) => [...list, { ...a, id, status: "confirmed" }]);
  return id;
}

export const reschedule = (id: number, change: Pick<Appointment, "doctorId" | "date" | "time">) => update(id, change);

export const isTaken = (doctorId: string, date: string, time: string, ignoreId?: number) =>
  appointmentStore.get().some((a) => a.id !== ignoreId && a.status !== "cancelled" && a.doctorId === doctorId && a.date === date && a.time === time);
