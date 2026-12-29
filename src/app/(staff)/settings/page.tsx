import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { SettingsBoard } from "@/components/settings/settings-board";

export const metadata: Metadata = { title: "Settings · Clinic Queue" };

export default function SettingsPage() {
  return (
    <PageShell active="/settings" title="Settings" fit>
      <SettingsBoard />
    </PageShell>
  );
}
