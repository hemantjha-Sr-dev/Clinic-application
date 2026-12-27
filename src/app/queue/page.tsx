import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { QueueBoard } from "@/components/queue/queue-board";

export const metadata: Metadata = { title: "Queue · Clinic Queue" };

export default function QueuePage() {
  return (
    <PageShell active="/queue" title="Queue" subtitle="Today's tokens, doctor wise">
      <QueueBoard />
    </PageShell>
  );
}
