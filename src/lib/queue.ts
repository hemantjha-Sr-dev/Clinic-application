import type { Appointment, Entry } from "./types";

/** Emergencies first, then by token number. */
export const byPriority = (a: Entry, b: Entry) => Number(b.emergency) - Number(a.emergency) || a.token - b.token;
export const waitingIn = (entries: Entry[]) => entries.filter((e) => e.status === "waiting").sort(byPriority);
export const nextToken = (entries: Entry[]) => Math.max(0, ...entries.map((e) => e.token)) + 1;

export const isOpen = (a: { status: string }) => a.status === "pending" || a.status === "confirmed";
export const byTime = (a: Appointment, b: Appointment) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
export const statusLabel = { pending: "Unconfirmed", confirmed: "Confirmed", arrived: "Checked in", cancelled: "Cancelled" };

/** Adds up one number across a list. */
export const sumBy = <T,>(list: T[], value: (item: T) => number) => list.reduce((n, item) => n + value(item), 0);
