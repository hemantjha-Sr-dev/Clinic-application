"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Clock, LogOut, QrCode, Stethoscope, Tv, Users } from "lucide-react";
import { Field, focus, outlineButton, primaryButton, Tabs } from "@/components/controls";
import { Panel } from "@/components/dashboard/parts";
import { Toast, type ToastData } from "@/components/toast";
import { dictionaries } from "@/lib/i18n";
import { signOut } from "@/lib/session";
import { cn } from "@/lib/utils";

const initial = { name: "Demo Clinic", phone: "98XXXXXX00", minutes: "6", opens: "09:00", closes: "17:00", language: "en" };

const screens = [
  { href: "/patients", label: "Patients", note: "Records and visits", icon: Users, inTopBar: true },
  { href: "/doctors", label: "Doctors", note: "Rooms and queues", icon: Stethoscope, inTopBar: true },
  { href: "/c/demo-clinic", label: "Patient token page", note: "Patients take a token", icon: QrCode, inTopBar: false },
  { href: "/tv/demo", label: "TV display", note: "For the waiting room", icon: Tv, inTopBar: false },
] as const;

const tile = cn("card-surface group flex h-full min-w-0 items-center gap-4 rounded-card bg-card p-4 transition-all duration-200 hover:border-mid hover:shadow-lg", focus);
const tileIcon = "flex size-12 shrink-0 items-center justify-center rounded-xl bg-soft text-primary";

/** One group of settings. The three cards share this shape, so their headings and fields line up. */
function Section({ icon: Icon, title, note, children }: { icon: typeof Users; title: string; note: string; children: React.ReactNode }) {
  return (
    <Panel aria-label={title} className="flex flex-col gap-4 md:p-5 short:gap-3 short:p-4">
      <header className="flex items-center gap-3 border-b pb-4 short:pb-3">
        <span className={tileIcon}>
          <Icon aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-[13px] text-muted-foreground">{note}</p>
        </div>
      </header>
      {children}
    </Panel>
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

  const words = dictionaries[values.language === "hi" ? "hi" : "en"];

  return (
    <>
      {/* the padding and negative margin keep card shadows from being clipped when this scrolls */}
      <div className="flex flex-col gap-4 xl:-m-2 xl:min-h-0 xl:!shrink xl:grow xl:overflow-y-auto xl:p-2 xl:*:shrink-0">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            // no database yet, so say so instead of pretending
            setToast({ message: "Saving is not connected yet" });
          }}
        >
          <div className="grid gap-4 xl:grid-cols-3">
            <Section icon={Building2} title="Clinic profile" note="Name and contact number">
              <Field label="Clinic name" {...bind("name")} />
              <Field label="Phone" type="tel" {...bind("phone")} />
            </Section>
            <Section icon={Clock} title="Timings" note="Opening hours and pace">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Opens at" type="time" {...bind("opens")} />
                <Field label="Closes at" type="time" {...bind("closes")} />
              </div>
              <Field label="Minutes per patient" type="number" min={1} {...bind("minutes")} />
            </Section>
            <Section icon={Tv} title="TV display" note="Language in the waiting room">
              <Tabs
                label="TV language" value={values.language}
                onChange={(language) => setValues((v) => ({ ...v, language }))}
                options={[{ value: "en", label: "English" }, { value: "hi", label: "Hindi" }]}
              />
              {/* a sample of the TV's words in the chosen language */}
              <div aria-hidden lang={values.language} className="shine flex flex-1 flex-col items-center justify-center rounded-xl p-3 text-center text-hero-foreground">
                <p className="text-[13px] font-semibold">{words.nowServing}</p>
                <p className="text-4xl leading-tight font-extrabold">12</p>
                <p className="text-[13px]">{words.next}: 13, 14, 15</p>
              </div>
            </Section>
          </div>

          <Panel className="flex flex-wrap items-center justify-end gap-2 md:px-5 md:py-3">
            <p aria-live="polite" className="mr-auto flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden className={cn("size-2 rounded-full", changed ? "bg-warning" : "bg-success")} />
              {changed ? "Unsaved changes" : "No changes"}
            </p>
            <button type="button" disabled={!changed} onClick={() => setValues(initial)} className={outlineButton}>
              Reset
            </button>
            <button type="submit" disabled={!changed} className={primaryButton}>
              Save changes
            </button>
          </Panel>
        </form>

        <ul className="grid gap-4 sm:grid-cols-2 xl:max-h-40 xl:!shrink-0 xl:grow xl:auto-rows-fr xl:grid-cols-3">
          {screens.map(({ href, label, note, icon: Icon, inTopBar }) => (
            <li key={href} className={cn("min-w-0", inTopBar && "md:hidden")}>
              <Link href={href === "/tv/demo" ? `${href}?lang=${values.language}` : href} className={tile}>
                <span className={tileIcon}>
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-[13px] text-muted-foreground">{note}</span>
                </span>
                <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
            </li>
          ))}
          <li className="min-w-0">
            <Link href="/login" onClick={signOut} className={cn(tile, "hover:border-destructive/40")}>
              <span className={cn(tileIcon, "bg-destructive/10 text-destructive")}>
                <LogOut aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-destructive">Sign out</span>
                <span className="block text-[13px] text-muted-foreground">Leave this device</span>
              </span>
            </Link>
          </li>
        </ul>
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
