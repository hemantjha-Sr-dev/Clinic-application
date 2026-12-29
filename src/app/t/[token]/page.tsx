import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { TokenStatus } from "@/components/token-status";
import { clinicNow } from "@/lib/clock";
import { doctorsToday } from "@/server/data";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Token status · Clinic Queue" };

export default function TokenStatusPage({ params }: PageProps<"/t/[token]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

// the address holds the token's random id, so others cannot guess it
async function Content({ params }: Pick<PageProps<"/t/[token]">, "params">) {
  const { token: id } = await params;
  await connection();
  const token = await db.token.findUnique({ where: { id }, include: { doctor: true, clinic: true } });
  if (!token) notFound();

  const expired = token.date !== clinicNow(token.clinic.timezone).today;
  const doctor = (await doctorsToday(token.clinic)).find((d) => d.id === token.doctorId);
  // the patient with the doctor counts as ahead too
  const ahead = !expired && token.status === "waiting" && doctor
    ? doctor.waiting.findIndex((e) => e.id === token.id) + (doctor.current ? 1 : 0)
    : 0;

  return (
    <>
      <AutoRefresh />
      <TokenStatus
        number={token.number} status={expired ? "expired" : token.status} recalled={!!token.recalledAt}
        doctor={token.doctor.name} room={token.doctor.room} serving={doctor?.serving} done={doctor?.done ?? 0}
        ahead={ahead} wait={ahead * token.clinic.minutesPerPatient}
      />
    </>
  );
}
