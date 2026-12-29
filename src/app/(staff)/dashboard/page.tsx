import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = { title: "Dashboard · Clinic Queue" };

export default function DashboardPage() {
  return (
    <AppShell active="/dashboard">
      <main>
        <Dashboard />
      </main>
    </AppShell>
  );
}
