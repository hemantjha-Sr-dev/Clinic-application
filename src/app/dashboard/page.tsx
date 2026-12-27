import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { DesktopDashboard } from "@/components/dashboard/desktop";
import { MobileDashboard } from "@/components/dashboard/mobile";

export const metadata: Metadata = { title: "Dashboard · Clinic Queue" };

export default function DashboardPage() {
  return (
    <AppShell active="/dashboard">
      <main>
        <MobileDashboard />
        <DesktopDashboard />
      </main>
    </AppShell>
  );
}
