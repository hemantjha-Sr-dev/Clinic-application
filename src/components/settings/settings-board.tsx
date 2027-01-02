"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Clock, LogOut, QrCode, Stethoscope, Tv, Users } from "lucide-react";
import { useClinic } from "@/components/clinic-context";
import { Field, focus, outlineButton, primaryButton, Tabs } from "@/components/controls";
import { Initials, Panel } from "@/components/dashboard/parts";
import { Toast } from "@/components/toast";
import { useAction } from "@/components/use-action";
import { formatTime } from "@/lib/format";
import { GUEST_EMAIL } from "@/lib/guest";
import { dictionaries } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { saveSettings } from "@/server/actions";
import { logOut } from "@/server/auth-actions";

const tile = cn("max-md:rounded-none max-md:border-0 max-md:py-3 max-md:shadow-none card-surface group flex h-full min-w-0 items-center gap-4 rounded-card bg-card p-4 transition-all duration-200 hover:border-mid hover:shadow-lg", focus);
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
  const { clinic, doctors, user } = useClinic();
  const saved = {
    name: clinic.name, phone: clinic.phone, minutesPerPatient: String(clinic.minutesPerPatient),
    opens: clinic.opens, closes: clinic.closes, tvLanguage: clinic.tvLanguage as string,
  };
  const guest = user.email === GUEST_EMAIL;
  type Key = keyof typeof saved;
  // only what was edited is kept here, so fresh data shows in untouched fields
  const [edits, setEdits] = useState<Partial<typeof saved>>({});
  const values = { ...saved, ...edits };
  const changed = (Object.keys(saved) as Key[]).some((k) => values[k] !== saved[k]);
  const { run, busy, toast, setToast, closeToast } = useAction();
  const bind = (key: Key) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEdits((v) => ({ ...v, [key]: e.target.value })),
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await run(() => saveSettings({ ...values, minutesPerPatient: Number(values.minutesPerPatient), tvLanguage: values.tvLanguage === "hi" ? "hi" : "en" }));
    if (result.error) return;
    setEdits({});
    setToast({ message: "Settings saved" });
  };

  const screens = [
    { href: "/patients", label: "Patients", note: "Records and visits", icon: Users, inTopBar: true },
    { href: "/doctors", label: "Doctors", note: "Rooms and queues", icon: Stethoscope, inTopBar: true },
    { href: `/c/${clinic.slug}`, label: "Patient token page", note: "Patients take a token", icon: QrCode, inTopBar: false },
    { href: `/tv/${clinic.slug}`, label: "TV display", note: "For the waiting room", icon: Tv, inTopBar: false },
  ];
  const words = dictionaries[values.tvLanguage === "hi" ? "hi" : "en"];
  const onTv = doctors.find((d) => d.current) ?? doctors[0];

  return (
    <>
      {/* the padding and negative margin keep card shadows from being clipped when this scrolls */}
      <div className="flex flex-col gap-4 xl:-m-2 xl:min-h-0 xl:!shrink xl:grow xl:overflow-y-auto xl:p-2 xl:*:shrink-0">
        {/* phones only: who is signed in, and where */}
        <section aria-label="Your account" className="shine flex flex-col gap-4 rounded-3xl p-4 text-hero-foreground max-md:order-first md:hidden">
          <div className="flex items-center gap-3">
            <Initials name={user.name} className="size-14 text-lg ring-4 ring-hero-foreground/25" />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{user.name}</p>
              <p className="truncate text-[13px] opacity-80">{user.email}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {[["Clinic", clinic.name], ["Hours", `${formatTime(clinic.opens)} – ${formatTime(clinic.closes)}`]].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-2xl bg-hero-panel px-3 py-2">
                <dt className="text-[11px] opacity-80">{label}</dt>
                <dd className="truncate text-[13px] font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <form
          className="flex flex-col gap-4"
          onSubmit={save}
        >
          {guest && <p role="note" className="rounded-xl bg-warning-soft px-4 py-2 text-sm font-medium text-warning-foreground">Settings are locked in guest mode.</p>}
          <fieldset disabled={guest} className="grid gap-4 xl:grid-cols-3">
            <Section icon={Building2} title="Clinic profile" note="Name and contact number">
              <Field label="Clinic name" {...bind("name")} />
              <Field label="Phone" type="tel" {...bind("phone")} />
            </Section>
            <Section icon={Clock} title="Timings" note="Opening hours and pace">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Opens at" type="time" {...bind("opens")} />
                <Field label="Closes at" type="time" {...bind("closes")} />
              </div>
              <Field label="Minutes per patient" type="number" min={1} {...bind("minutesPerPatient")} />
            </Section>
            <Section icon={Tv} title="TV display" note="Language in the waiting room">
              <Tabs
                label="TV language" value={values.tvLanguage}
                onChange={(tvLanguage) => setEdits((v) => ({ ...v, tvLanguage }))}
                options={[{ value: "en", label: "English" }, { value: "hi", label: "Hindi" }]}
              />
              {/* what the TV shows now, in the chosen language */}
              <div aria-hidden lang={values.tvLanguage} className="shine flex flex-1 flex-col items-center justify-center rounded-xl p-3 text-center text-hero-foreground">
                <p className="text-[13px] font-semibold">{words.nowServing}</p>
                <p className="text-4xl leading-tight font-extrabold">{onTv?.serving ?? "–"}</p>
                <p className="text-[13px]">{words.next}: {onTv?.waiting.slice(0, 3).map((e) => e.token).join(", ") || "–"}</p>
              </div>
            </Section>
          </fieldset>

          {/* on phones it shows only after an edit, and stays above the bottom bar */}
          <Panel className={cn("flex flex-wrap items-center justify-end gap-2 md:px-5 md:py-3", changed ? "max-md:sticky max-md:bottom-24 max-md:z-10 max-md:*:grow" : "max-md:hidden")}>
            <p aria-live="polite" className="mr-auto flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden className={cn("size-2 rounded-full", changed ? "bg-warning" : "bg-success")} />
              {changed ? "Unsaved changes" : "No changes"}
            </p>
            <button type="button" disabled={!changed} onClick={() => setEdits({})} className={outlineButton}>
              Reset
            </button>
            <button type="submit" disabled={!changed || busy} className={primaryButton}>
              Save changes
            </button>
          </Panel>
        </form>

        <ul className="grid gap-4 max-md:card-surface max-md:order-first max-md:grid-cols-1 max-md:gap-0 max-md:divide-y max-md:overflow-hidden max-md:rounded-3xl max-md:bg-card sm:grid-cols-2 xl:max-h-40 xl:!shrink-0 xl:grow xl:auto-rows-fr xl:grid-cols-3">
          {screens.map(({ href, label, note, icon: Icon, inTopBar }) => (
            <li key={label} className={cn("min-w-0", inTopBar && "md:hidden")}>
              <Link href={href} className={tile}>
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
            <button type="button" onClick={() => logOut()} className={cn(tile, "w-full text-left hover:border-destructive/40")}>
              <span className={cn(tileIcon, "bg-destructive/10 text-destructive")}>
                <LogOut aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-destructive">Sign out</span>
                <span className="block text-[13px] text-muted-foreground">Leave this device</span>
              </span>
            </button>
          </li>
        </ul>
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
