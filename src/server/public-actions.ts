"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clinicNow } from "@/lib/clock";
import { atomic, db } from "./db";
import { issueToken, savePatient } from "./tokens";

const form = z.object({
  slug: z.string().max(60),
  doctorId: z.string().min(1, "Choose a doctor").max(40),
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
});

/** A patient takes a token without signing in. Asking twice on a day gives the same token. */
export async function takeToken(input: z.input<typeof form>) {
  const parsed = form.safeParse(input);
  if (!parsed.success) return parsed.error.issues[0].message;
  const v = parsed.data;

  const doctor = await db.doctor.findFirst({ where: { id: v.doctorId, active: true, clinic: { slug: v.slug } }, include: { clinic: true } });
  if (!doctor) return "This doctor is not taking tokens.";
  const { today } = clinicNow(doctor.clinic.timezone);

  const token = await atomic(async (tx) => {
    const patient = await savePatient(tx, doctor.clinicId, v.name, v.phone);
    const open = await tx.token.findFirst({ where: { patientId: patient.id, doctorId: doctor.id, date: today, status: { in: ["waiting", "serving"] } } });
    if (open) return open;
    // a ceiling, so a script cannot fill a day without end
    if ((await tx.token.count({ where: { doctorId: doctor.id, date: today } })) >= 300) return null;
    return issueToken(tx, { clinicId: doctor.clinicId, doctorId: doctor.id, date: today, patientId: patient.id, name: v.name, note: "Self check-in" });
  });
  if (!token) return "No more tokens today. Please ask at the front desk.";
  redirect(`/t/${token.id}`);
}
