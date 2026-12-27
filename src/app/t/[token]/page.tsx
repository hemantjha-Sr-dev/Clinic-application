import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BellRing, CircleCheck, Clock, Users } from "lucide-react";
import { z } from "zod";
import { doctors } from "@/components/dashboard/data";
import { Panel, Progress } from "@/components/dashboard/parts";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "Token status · Clinic Queue" };

export default function TokenStatusPage({ params }: PageProps<"/t/[token]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ token: string }> }) {
  const parsed = z.coerce.number().int().positive().max(999).safeParse((await params).token);
  if (!parsed.success) notFound();

  const token = parsed.data;
  const doctor = doctors[0];
  const ahead = Math.max(token - doctor.serving, 0);
  const [message, Icon] =
    token < doctor.serving ? (["This token is done", CircleCheck] as const)
      : ahead === 0 ? (["It is your turn", BellRing] as const)
        : ahead <= 3 ? (["Almost your turn, stay nearby", BellRing] as const)
          : (["Please wait, we will call you", Clock] as const);

  return (
    <PublicShell title={`Token ${token}`} subtitle={`${doctor.name} · ${doctor.room}`}>
      <p role="status" className="flex items-center gap-3 rounded-card bg-banner p-4 font-bold text-banner-foreground">
        <Icon className="size-6 shrink-0" /> {message}
      </p>
      <dl className="grid grid-cols-3 gap-3 text-center">
        {([["Now serving", doctor.serving, Users], ["Ahead of you", ahead, Users], ["Approx. wait", `${ahead * 6}m`, Clock]] as const).map(([label, value]) => (
          <Panel key={label} className="px-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </Panel>
        ))}
      </dl>
      <Panel>
        <h2 className="mb-3 font-bold">Queue progress</h2>
        <Progress done={Math.min(doctor.serving, token)} total={token} />
      </Panel>
    </PublicShell>
  );
}
