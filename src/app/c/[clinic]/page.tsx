import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { PublicShell } from "@/components/public-shell";
import { TakeTokenForm } from "@/components/take-token-form";
import { doctorsToday } from "@/server/data";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Take a token · Clinic Queue" };

export default function TakeTokenPage({ params }: PageProps<"/c/[clinic]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ clinic: string }> }) {
  const { clinic: slug } = await params;
  await connection();
  const clinic = await db.clinic.findUnique({ where: { slug } });
  if (!clinic) notFound();
  // only names and counts reach the browser, never other patients
  const doctors = (await doctorsToday(clinic)).map((d) => ({ id: d.id, name: d.name, waiting: d.waiting.length }));

  return (
    <PublicShell title={clinic.name} subtitle="Take a token for today">
      <AutoRefresh every={15000} />
      {doctors.length ? <TakeTokenForm slug={slug} doctors={doctors} /> : <p className="text-center text-muted-foreground">No doctor is taking tokens right now.</p>}
    </PublicShell>
  );
}
