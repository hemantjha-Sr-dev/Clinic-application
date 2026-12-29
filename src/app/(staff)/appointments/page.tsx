import type { Metadata } from "next";
import { AppointmentBoard } from "@/components/appointments/board";

export const metadata: Metadata = { title: "Appointments · Clinic Queue" };

export default function AppointmentsPage() {
  return <AppointmentBoard />;
}
