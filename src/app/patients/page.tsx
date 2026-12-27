import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PatientList } from "@/components/patients/patient-list";

export const metadata: Metadata = { title: "Patients · Clinic Queue" };

export default function PatientsPage() {
  return (
    <PageShell active="/patients" title="Patients" subtitle="Records and last visits">
      <PatientList />
    </PageShell>
  );
}
