import { addDays, clinicNow } from "@/lib/clock";
import { waitingIn } from "@/lib/queue";
import type { ClinicData, Doctor, Entry } from "@/lib/types";
import type { Clinic, Token } from "@/generated/prisma/client";
import { db } from "./db";

const toEntry = (t: Token): Entry => ({ id: t.id, token: t.number, name: t.name, note: t.note, status: t.status, emergency: t.emergency });

/** A clinic's active doctors with today's queues. */
export async function doctorsToday(clinic: Clinic): Promise<Doctor[]> {
  const { today } = clinicNow(clinic.timezone);
  const doctors = await db.doctor.findMany({
    where: { clinicId: clinic.id, active: true },
    orderBy: { createdAt: "asc" },
    include: { tokens: { where: { date: today }, orderBy: { number: "asc" } } },
  });
  return doctors.map((d) => {
    const entries = d.tokens.map(toEntry);
    const current = entries.find((e) => e.status === "serving");
    const waits = d.tokens.flatMap((t) => (t.calledAt ? [(t.calledAt.getTime() - t.createdAt.getTime()) / 60_000] : []));
    return {
      id: d.id, name: d.name, room: d.room, entries, current, serving: current?.token,
      waiting: waitingIn(entries),
      done: entries.filter((e) => e.status === "done").length,
      skipped: entries.filter((e) => e.status === "skipped").length,
      avgWait: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0,
    };
  });
}

/** Everything the staff screens show, for one clinic. */
export async function clinicData(user: { name: string; email: string; clinic: Clinic }): Promise<ClinicData> {
  const { clinic } = user;
  const { today, time } = clinicNow(clinic.timezone);

  const [doctors, appointments, patients, called] = await Promise.all([
    doctorsToday(clinic),
    db.appointment.findMany({
      where: { clinicId: clinic.id, date: { gte: today, lte: addDays(today, 6) } },
      include: { patient: true, token: true },
    }),
    db.patient.findMany({
      where: { clinicId: clinic.id },
      orderBy: { createdAt: "desc" },
      include: {
        tokens: { orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 1, include: { doctor: true } },
        appointments: { orderBy: { createdAt: "desc" }, take: 1, include: { doctor: true } },
      },
    }),
    db.token.findMany({ where: { clinicId: clinic.id, date: today, calledAt: { not: null } }, select: { calledAt: true } }),
  ]);

  const hours = called.map((t) => Number(clinicNow(clinic.timezone, t.calledAt!).time.slice(0, 2)));
  const first = Math.min(Number(clinic.opens.slice(0, 2)), ...hours);
  const last = Math.max(Math.ceil(Number(clinic.closes.slice(0, 2)) + Number(clinic.closes.slice(3)) / 60) - 1, first, ...hours);

  return {
    today, now: time,
    user: { name: user.name, email: user.email },
    clinic: {
      slug: clinic.slug, name: clinic.name, phone: clinic.phone, opens: clinic.opens, closes: clinic.closes,
      minutesPerPatient: clinic.minutesPerPatient, tvLanguage: clinic.tvLanguage === "hi" ? "hi" : "en",
    },
    doctors,
    appointments: appointments.map((a) => ({
      id: a.id, name: a.patient.name, phone: a.patient.phone, age: a.patient.age, doctorId: a.doctorId,
      date: a.date, time: a.time, status: a.status, token: a.token?.number,
    })),
    patients: patients.map((p) => ({
      id: p.id, name: p.name, phone: p.phone, age: p.age,
      doctor: p.tokens[0]?.doctor.name ?? p.appointments[0]?.doctor.name ?? "",
      lastVisit: p.tokens[0]?.date ?? "",
    })),
    hourly: Array.from({ length: last - first + 1 }, (_, i) => ({ hour: first + i, patients: hours.filter((h) => h === first + i).length })),
  };
}
