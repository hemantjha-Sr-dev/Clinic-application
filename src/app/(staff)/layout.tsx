import { Suspense } from "react";
import { ClinicProvider } from "@/components/clinic-context";
import { StaffSkeleton } from "@/components/staff-skeleton";
import { clinicData } from "@/server/data";
import { requireUser } from "@/server/session";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<StaffSkeleton />}>
      <Staff>{children}</Staff>
    </Suspense>
  );
}

// signed-out visitors are sent to /login before anything is read
async function Staff({ children }: { children: React.ReactNode }) {
  const data = await clinicData(await requireUser());
  return <ClinicProvider data={data}>{children}</ClinicProvider>;
}
