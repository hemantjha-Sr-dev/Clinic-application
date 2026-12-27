import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, LogOut, QrCode, Stethoscope, Tv, Users } from "lucide-react";
import { Field, primaryButton, SelectField } from "@/components/controls";
import { Panel } from "@/components/dashboard/parts";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Settings · Clinic Queue" };

const links = [
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/c/demo-clinic", label: "Patient token page", icon: QrCode },
  { href: "/tv/demo", label: "TV display", icon: Tv },
  { href: "/login", label: "Sign out", icon: LogOut },
] as const;

export default function SettingsPage() {
  return (
    <PageShell active="/settings" title="Settings" subtitle="Clinic details and screens">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,2fr)]">
        <Panel>
          <h2 className="mb-4 text-lg font-bold">Clinic</h2>
          <form className="grid gap-4 sm:grid-cols-2">
            <Field label="Clinic name" defaultValue="Demo Clinic" className="sm:col-span-2" />
            <Field label="Phone" type="tel" defaultValue="98XXXXXX00" />
            <Field label="Minutes per patient" type="number" min={1} defaultValue={6} />
            <Field label="Opens at" type="time" defaultValue="09:00" />
            <Field label="Closes at" type="time" defaultValue="17:00" />
            <SelectField label="TV language" defaultValue="en">
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </SelectField>
            <button type="button" className={`${primaryButton} self-end`}>Save changes</button>
          </form>
        </Panel>
        <Panel className="self-start">
          <h2 className="mb-2 text-lg font-bold">Screens</h2>
          <ul className="divide-y">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 py-4 font-medium">
                  <span className="rounded-xl bg-soft p-2.5"><Icon className="size-5" /></span>
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PageShell>
  );
}
