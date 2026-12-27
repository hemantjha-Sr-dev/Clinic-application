import type { Metadata } from "next";
import { QueueBoard } from "@/components/queue/queue-board";

export const metadata: Metadata = { title: "Queue · Clinic Queue" };

export default function QueuePage() {
  return <QueueBoard />;
}
