import type { Prisma } from "@/generated/prisma/client";

/** Adds a waiting token with the doctor's next number for that day. Run inside `atomic`. */
export async function issueToken(tx: Prisma.TransactionClient, data: {
  clinicId: string; doctorId: string; date: string; name: string; note: string; patientId?: string;
}) {
  const last = await tx.token.aggregate({ where: { doctorId: data.doctorId, date: data.date }, _max: { number: true } });
  return tx.token.create({ data: { ...data, number: (last._max.number ?? 0) + 1 } });
}

/** The patient record for this name and number, created on the first visit. */
export function savePatient(tx: Prisma.TransactionClient, clinicId: string, name: string, phone: string, age?: number) {
  return tx.patient.upsert({
    where: { clinicId_phone_name: { clinicId, phone, name } },
    create: { clinicId, name, phone, age },
    update: age === undefined ? {} : { age },
  });
}
