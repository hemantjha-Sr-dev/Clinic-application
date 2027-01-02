"use server";

import { GUEST_EMAIL } from "@/lib/guest";
import { formatDate } from "@/lib/format";
import { refresh } from "next/cache";
import { z } from "zod";
import { addDays, clinicNow, daySlots } from "@/lib/clock";
import { waitingIn } from "@/lib/queue";
import { atomic, db } from "./db";
import { requireUser } from "./session";
import { issueToken, savePatient } from "./tokens";

/** Every action returns this. `error` is written for the person at the screen. */
export type Result<T = object> = Partial<T> & { error?: string };

const id = z.string().min(1).max(40);
const personName = z.string().trim().min(2, "Enter the patient's name").max(80);
const phone = z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number");
const invalid = (error: z.ZodError) => ({ error: error.issues[0]?.message ?? "Check the form and try again." });

/** The signed-in clinic and its own doctor, so one clinic can never touch another's records. */
async function context(doctorId?: string) {
  const { clinic } = await requireUser();
  const doctor = doctorId
    ? await db.doctor.findFirst({ where: { id: id.parse(doctorId), clinicId: clinic.id, active: true } })
    : null;
  return { clinic, doctor, ...clinicNow(clinic.timezone) };
}

// ---- queue ----

export async function addToken(doctorId: string, name: string, note: string): Promise<Result<{ token: number }>> {
  const input = z.object({ name: personName, note: z.string().trim().max(80) }).safeParse({ name, note });
  if (!input.success) return invalid(input.error);
  const { clinic, doctor, today } = await context(doctorId);
  if (!doctor) return { error: "Choose a doctor." };
  const token = await atomic((tx) => issueToken(tx, {
    clinicId: clinic.id, doctorId: doctor.id, date: today, name: input.data.name, note: input.data.note || "Walk-in",
  }));
  refresh();
  return { token: token.number };
}

/** Finishes the current patient and calls the next waiting one. */
export async function callNext(doctorId: string): Promise<Result<{ calledId: string; previousId: string; token: number; name: string }>> {
  const { doctor, today } = await context(doctorId);
  if (!doctor) return { error: "This doctor is no longer listed." };
  const result = await atomic(async (tx) => {
    const tokens = await tx.token.findMany({ where: { doctorId: doctor.id, date: today } });
    const current = tokens.find((t) => t.status === "serving");
    const next = waitingIn(tokens.map((t) => ({ ...t, token: t.number })))[0];
    if (current) await tx.token.update({ where: { id: current.id }, data: { status: "done" } });
    if (next) await tx.token.update({ where: { id: next.id }, data: { status: "serving", calledAt: new Date(), recalledAt: null } });
    return { calledId: next?.id, previousId: current?.id, token: next?.token, name: next?.name };
  });
  refresh();
  return result;
}

/** Takes back the last call, unless the queue has moved on since. */
export async function undoCall(calledId: string, previousId?: string): Promise<Result> {
  const { clinic } = await context();
  await atomic(async (tx) => {
    const undone = await tx.token.updateMany({
      where: { id: id.parse(calledId), clinicId: clinic.id, status: "serving" },
      data: { status: "waiting", calledAt: null },
    });
    if (undone.count && previousId) {
      await tx.token.updateMany({ where: { id: id.parse(previousId), clinicId: clinic.id, status: "done" }, data: { status: "serving" } });
    }
  });
  refresh();
  return {};
}

/** Calls the current token again: the TV and the patient's page flash it. */
export async function recall(tokenId: string): Promise<Result> {
  const { clinic } = await context();
  await db.token.updateMany({ where: { id: id.parse(tokenId), clinicId: clinic.id, status: "serving" }, data: { recalledAt: new Date() } });
  refresh();
  return {};
}

export async function updateToken(tokenId: string, change: { status?: "skipped" | "waiting"; emergency?: boolean }): Promise<Result> {
  const data = z.object({ status: z.enum(["skipped", "waiting"]).optional(), emergency: z.boolean().optional() }).parse(change);
  const { clinic, today } = await context();
  await db.token.updateMany({ where: { id: id.parse(tokenId), clinicId: clinic.id, date: today }, data });
  refresh();
  return {};
}

// ---- appointments ----

const slot = z.object({
  doctorId: id,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time slot"),
});
const booking = slot.extend({
  name: personName, phone, confirmed: z.boolean(),
  age: z.number().int().min(0).max(130, "Enter a real age").optional(),
});

/** Why this slot cannot be booked, if it cannot. */
function slotProblem(s: z.infer<typeof slot>, clinic: { opens: string; closes: string }, today: string, now: string) {
  const inRange = s.date >= today && s.date <= addDays(today, 6) && daySlots(clinic.opens, clinic.closes).includes(s.time);
  if (!inRange || (s.date === today && s.time <= now)) return "That slot is not available";
}

export async function bookAppointment(input: z.input<typeof booking>): Promise<Result<{ id: string; date: string }>> {
  const parsed = booking.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const { clinic, doctor, today, time } = await context(v.doctorId);
  if (!doctor) return { error: "Choose a doctor." };
  const problem = slotProblem(v, clinic, today, time);
  if (problem) return { error: problem };

  const made = await atomic(async (tx) => {
    const taken = await tx.appointment.findFirst({ where: { doctorId: doctor.id, date: v.date, time: v.time, status: { not: "cancelled" } } });
    if (taken) return null;
    const patient = await savePatient(tx, clinic.id, v.name, v.phone, v.age);
    return tx.appointment.create({
      data: { clinicId: clinic.id, doctorId: doctor.id, patientId: patient.id, date: v.date, time: v.time, status: v.confirmed ? "confirmed" : "pending" },
    });
  });
  if (!made) return { error: "That slot was just taken" };
  refresh();
  return { id: made.id, date: made.date };
}

export async function rescheduleAppointment(appointmentId: string, input: z.input<typeof slot>): Promise<Result<{ id: string; date: string }>> {
  const parsed = slot.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const { clinic, doctor, today, time } = await context(v.doctorId);
  if (!doctor) return { error: "Choose a doctor." };
  const problem = slotProblem(v, clinic, today, time);
  if (problem) return { error: problem };

  const own = id.parse(appointmentId);
  const moved = await atomic(async (tx) => {
    const taken = await tx.appointment.findFirst({ where: { id: { not: own }, doctorId: doctor.id, date: v.date, time: v.time, status: { not: "cancelled" } } });
    if (taken) return 0;
    const result = await tx.appointment.updateMany({
      where: { id: own, clinicId: clinic.id, status: { in: ["pending", "confirmed"] } },
      data: { doctorId: doctor.id, date: v.date, time: v.time },
    });
    return result.count;
  });
  if (!moved) return { error: "That slot is not available" };
  refresh();
  return { id: own, date: v.date };
}

export async function setAppointment(appointmentId: string, status: "confirmed" | "cancelled"): Promise<Result> {
  const next = z.enum(["confirmed", "cancelled"]).parse(status);
  const { clinic } = await context();
  await db.appointment.updateMany({
    where: { id: id.parse(appointmentId), clinicId: clinic.id, status: { in: ["pending", "confirmed"] } },
    data: { status: next },
  });
  refresh();
  return {};
}

/** Gives a token for today's appointment. */
export async function checkIn(appointmentId: string): Promise<Result<{ token: number }>> {
  const { clinic, today } = await context();
  const token = await atomic(async (tx) => {
    const a = await tx.appointment.findFirst({
      where: { id: id.parse(appointmentId), clinicId: clinic.id, date: today, status: "confirmed", doctor: { active: true } },
      include: { patient: true },
    });
    if (!a) return null;
    const made = await issueToken(tx, {
      clinicId: clinic.id, doctorId: a.doctorId, date: today, patientId: a.patientId, name: a.patient.name, note: "Appointment",
    });
    await tx.appointment.update({ where: { id: a.id }, data: { status: "arrived", tokenId: made.id } });
    return made.number;
  });
  if (token === null) return { error: "This appointment cannot be checked in." };
  refresh();
  return { token };
}

// ---- doctors and clinic ----

export async function addDoctor(name: string, room: string): Promise<Result> {
  const input = z.object({
    name: z.string().trim().min(2, "Enter the doctor's name").max(60),
    room: z.string().trim().min(1, "Enter the room").max(30),
  }).safeParse({ name, room });
  if (!input.success) return invalid(input.error);
  const { clinic } = await context();
  await db.doctor.create({ data: { ...input.data, clinicId: clinic.id } });
  refresh();
  return {};
}

/** Hides a doctor. Their past tokens stay in the records. */
export async function removeDoctor(doctorId: string): Promise<Result> {
  const { doctor, today } = await context(doctorId);
  if (!doctor) return {};
  const [queued, booked] = await Promise.all([
    db.token.count({ where: { doctorId: doctor.id, date: today, status: { in: ["waiting", "serving"] } } }),
    db.appointment.findMany({ where: { doctorId: doctor.id, date: { gte: today }, status: { in: ["pending", "confirmed"] } }, select: { date: true }, orderBy: { date: "asc" } }),
  ]);
  if (queued) return { error: `Finish this doctor's queue first (${queued} left).` };
  if (booked.length) {
    const first = formatDate(booked[0].date, { day: "numeric", month: "short" });
    return { error: `${booked.length} upcoming appointment(s), first on ${first}. Cancel or reschedule them in Bookings.` };
  }
  await db.doctor.update({ where: { id: doctor.id }, data: { active: false } });
  refresh();
  return {};
}

const settings = z.object({
  name: z.string().trim().min(2, "Enter the clinic's name").max(80),
  phone: z.string().trim().max(20),
  opens: z.string().regex(/^\d{2}:\d{2}$/, "Enter the opening time"),
  closes: z.string().regex(/^\d{2}:\d{2}$/, "Enter the closing time"),
  minutesPerPatient: z.coerce.number().int().min(1, "At least 1 minute").max(120, "At most 120 minutes"),
  tvLanguage: z.enum(["en", "hi"]),
}).refine((s) => s.opens < s.closes, "Closing time must be after opening time");

export async function saveSettings(input: z.input<typeof settings>): Promise<Result> {
  const parsed = settings.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email, clinic } = await requireUser();
  if (email === GUEST_EMAIL) return { error: "Settings are locked in guest mode." };
  await db.clinic.update({ where: { id: clinic.id }, data: parsed.data });
  refresh();
  return {};
}
