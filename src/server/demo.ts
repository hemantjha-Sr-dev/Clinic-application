import { randomUUID } from "node:crypto";
import { clinicNow } from "@/lib/clock";
import { atomic } from "./db";

const doctors = [["Dr. Sharma", "Room 1"], ["Dr. Verma", "Room 2"], ["Dr. Raman", "Room 3"], ["Dr. Nair", "Room 4"]];
const names = ["Aarav", "Priya", "Rohan", "Ananya", "Vikram", "Neha", "Arjun", "Sneha", "Karan", "Divya", "Amit", "Pooja", "Rahul",
  "Meera", "Sid", "Kavya", "Manish", "Ritu", "Imran", "Shreya", "Nikhil", "Tanvi", "Harsh", "Isha", "Dev"];
const reasons = ["Fever", "Follow-up", "Cough and cold", "Back pain", "Blood pressure", "Headache", "Routine check-up"];
// when each seen patient was called: a busy late morning and a second rush after lunch
const calls = ["09:20", "10:05", "10:25", "10:50", "11:05", "11:20", "11:35", "11:50", "12:10", "12:30", "12:45", "13:15", "14:10", "14:40", "15:05", "15:25", "15:50", "16:20"];

const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Replaces everything in the guest clinic with a fresh, full day of made-up data. Only ever pass the guest's clinic. */
export async function resetDemo(clinicId: string) {
  await atomic(async (tx) => {
    const where = { clinicId };
    await tx.appointment.deleteMany({ where });
    await tx.token.deleteMany({ where });
    await tx.patient.deleteMany({ where });
    await tx.doctor.deleteMany({ where });
    const { timezone } = await tx.clinic.update({
      where: { id: clinicId },
      data: { name: "Demo Clinic", phone: "0000000000", opens: "09:00", closes: "18:00", minutesPerPatient: 6, tvLanguage: "en" },
    });
    const { today, time } = clinicNow(timezone);
    const now = new Date();
    // the demo clinic keeps the default Asia/Kolkata clock
    const at = (clock: string) => new Date(`${today}T${clock}:00+05:30`);

    const doctorRows = doctors.map(([name, room], i) => ({ id: randomUUID(), clinicId, name, room, createdAt: new Date(now.getTime() + i) }));
    const patientRows = names.map((name, i) => ({ id: randomUUID(), clinicId, name: `${name} Sample`, phone: String(i + 1).padStart(10, "0"), age: 21 + ((i * 7) % 48) }));

    // 25 tokens: 12 done, then 2 skipped, one with each doctor, and 7 waiting (the first an emergency)
    const numbers = doctors.map(() => 0);
    const tokenRows = patientRows.map((patient, i) => {
      const status = i < 12 ? "done" as const : i < 14 ? "skipped" as const : i < 18 ? "serving" as const : "waiting" as const;
      const doctor = i % doctors.length;
      const calledAt = i < calls.length ? at(calls[i]) : null;
      return {
        id: randomUUID(), clinicId, doctorId: doctorRows[doctor].id, patientId: patient.id, date: today, number: ++numbers[doctor],
        name: patient.name, note: i === 18 ? "Chest pain" : reasons[i % reasons.length], status, emergency: i === 18,
        createdAt: calledAt ? new Date(calledAt.getTime() - (8 + (i % 5) * 3) * 60_000) : now, calledAt,
      };
    });

    // 8 appointments: 3 already checked in, 5 still to come after the time now
    const minute = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    const nextSlot = Math.ceil((minute + 1) / 15) * 15;
    const appointmentRows = [
      ...tokenRows.slice(0, 3).map((t, i) => ({ doctorId: t.doctorId, patientId: t.patientId, time: calls[i], status: "arrived" as const, tokenId: t.id })),
      ...patientRows.slice(20).map((p, i) => ({
        doctorId: doctorRows[i % doctors.length].id, patientId: p.id, time: hhmm(Math.min(nextSlot + i * 15, 23 * 60 + 45)),
        status: i === 2 ? "pending" as const : "confirmed" as const, tokenId: null,
      })),
    ].map((a) => ({ ...a, clinicId, date: today }));

    await tx.doctor.createMany({ data: doctorRows });
    await tx.patient.createMany({ data: patientRows });
    await tx.token.createMany({ data: tokenRows });
    await tx.appointment.createMany({ data: appointmentRows });
  });
}
