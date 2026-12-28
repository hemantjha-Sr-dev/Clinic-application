import type { Metadata } from "next";
import { DoctorBoard } from "@/components/doctors/doctor-board";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Doctors · Clinic Queue" };

export default function DoctorsPage() {
  return (
    <PageShell active="/doctors" title="Doctors" fit>
      <DoctorBoard />
    </PageShell>
  );
}
