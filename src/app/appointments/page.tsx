import type { Metadata } from "next";
import { AppointmentBoard } from "@/components/appointments/board";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Appointments · Clinic Queue" };

export default function AppointmentsPage() {
  return (
    <PageShell active="/appointments" title="Appointments" subtitle="Book, confirm and check in">
      <AppointmentBoard />
    </PageShell>
  );
}
