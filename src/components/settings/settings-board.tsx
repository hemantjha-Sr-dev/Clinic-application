"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Clock, LogOut, QrCode, Stethoscope, Tv, Users } from "lucide-react";
import { Field, focus, outlineButton, primaryButton, Tabs } from "@/components/controls";
import { Panel } from "@/components/dashboard/parts";
import { ThemeChips } from "@/components/theme-picker";
import { Toast, type ToastData } from "@/components/toast";
import { signOut } from "@/lib/session";
import { cn } from "@/lib/utils";

const initial = { name: "Demo Clinic", phone: "98XXXXXX00", minutes: "6", opens: "09:00", closes: "17:00", language: "en" };

const screens = [
  { href: "/patients", label: "Patients", note: "Records and visits", icon: Users, inTopBar: true },
  { href: "/doctors", label: "Doctors", note: "Rooms and queues", icon: Stethoscope, inTopBar: true },
  { href: "/c/demo-clinic", label: "Patient token page", note: "Patients take a token", icon: QrCode, inTopBar: false },
  { href: "/tv/demo", label: "TV display", note: "For the waiting room", icon: Tv, inTopBar: false },
] as const;

function Heading({ icon: Icon, children }: { icon: typeof Users; children: React.ReactNode }) {
  return (
    <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
      <Icon aria-hidden className="size-4 text-primary" /> {children}
    </h3>
  );
}

export function SettingsBoard() {
  const [values, setValues] = useState(initial);
  const [toast, setToast] = useState<ToastData>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const changed = (Object.keys(initial) as (keyof typeof initial)[]).some((k) => values[k] !== initial[k]);
  const bind = (key: keyof typeof initial) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:min-h-0 xl:!shrink xl:gap-3">
        <Panel className="flex flex-col md:p-0 xl:min-h-0">
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              // no database yet, so say so instead of pretending
              setToast({ message: "Saving is not connected yet" });
            }}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-5 md:p-5 xl:overflow-y-auto short:gap-3">
              <section aria-label="Clinic profile">
                <Heading icon={Building2}>Clinic profile</Heading>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Clinic name" {...bind("name")} />
                  <Field label="Phone" type="tel" {...bind("phone")} />
                </div>
              </section>
              <section aria-label="Timings" className="border-t pt-4 short:pt-3">
                <Heading icon={Clock}>Timings</Heading>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Opens at" type="time" {...bind("opens")} />
                  <Field label="Closes at" type="time" {...bind("closes")} />
                  <Field label="Minutes per patient" type="number" min={1} {...bind("minutes")} />
                </div>
              </section>
              <section aria-label="TV display language" className="border-t pt-4 short:pt-3">
                <Heading icon={Tv}>TV display language</Heading>
                <Tabs
                  label="TV language" compact value={values.language}
                  onChange={(language) => setValues((v) => ({ ...v, language }))}
                  options={[{ value: "en", label: "English" }, { value: "hi", label: "Hindi" }]}
                />
              </section>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-4 md:mt-0 md:px-5 md:py-3">
              <p aria-live="polite" className="mr-auto text-[13px] text-muted-foreground">{changed ? "Unsaved changes" : "No changes"}</p>
              <button type="button" disabled={!changed} onClick={() => setValues(initial)} className={outlineButton}>
                Reset
              </button>
              <button type="submit" disabled={!changed} className={primaryButton}>
                Save changes
              </button>
            </div>
          </form>
        </Panel>

        <div className="flex min-w-0 flex-col gap-4 xl:-m-2 xl:min-h-0 xl:gap-3 xl:overflow-y-auto xl:p-2 xl:*:shrink-0">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:!shrink xl:grow xl:gap-3">
            {screens.map(({ href, label, note, icon: Icon, inTopBar }) => (
              <li key={href} className={cn("min-w-0", inTopBar && "md:hidden")}>
                <Link href={href === "/tv/demo" ? `${href}?lang=${values.language}` : href} className={cn("card-surface group flex h-full flex-col justify-between gap-4 rounded-card bg-card p-5 transition-all duration-200 hover:border-mid hover:shadow-lg short:gap-2 short:p-3", focus)}>
                  <span className="flex items-start justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-soft text-primary transition-transform duration-200 group-hover:scale-110">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <ArrowUpRight aria-hidden className="size-5 text-muted-foreground group-hover:text-primary" />
                  </span>
                  <span>
                    <span className="block font-semibold">{label}</span>
                    <span className="block text-[13px] text-muted-foreground">{note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Link href="/login" onClick={signOut} className={cn("card-surface flex h-14 items-center justify-center gap-2 rounded-card bg-card font-semibold text-destructive hover:bg-destructive/5 short:h-11", focus)}>
            <LogOut aria-hidden className="size-4" /> Sign out
          </Link>
        </div>
      </div>
      {/* phones have no top bar, so the theme is chosen here */}
      <Panel className="md:hidden">
        <h2 className="mb-3 font-semibold">Theme</h2>
        <ThemeChips />
      </Panel>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
