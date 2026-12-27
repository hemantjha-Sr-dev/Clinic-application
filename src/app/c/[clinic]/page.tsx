import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/public-shell";
import { TakeTokenForm } from "@/components/take-token-form";

export const metadata: Metadata = { title: "Take a token · Clinic Queue" };

export default function TakeTokenPage({ params }: PageProps<"/c/[clinic]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ clinic: string }> }) {
  const { clinic } = await params;
  const name = clinic.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  return (
    <PublicShell title={name} subtitle="Take a token for today">
      <TakeTokenForm />
    </PublicShell>
  );
}
