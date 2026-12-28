import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { TokenStatus } from "@/components/token-status";

export const metadata: Metadata = { title: "Token status · Clinic Queue" };

export default function TokenStatusPage({ params, searchParams }: PageProps<"/t/[token]">) {
  return (
    <Suspense>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

// token numbers are per doctor, so ?d= says whose queue
async function Content({ params, searchParams }: Pick<PageProps<"/t/[token]">, "params" | "searchParams">) {
  const parsed = z.coerce.number().int().positive().max(999).safeParse((await params).token);
  if (!parsed.success) notFound();
  const { d } = await searchParams;

  return <TokenStatus token={parsed.data} doctorId={typeof d === "string" ? d : undefined} />;
}
