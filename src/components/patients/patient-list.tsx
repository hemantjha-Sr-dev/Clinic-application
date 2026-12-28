"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Baby, CalendarCheck, CalendarPlus, HeartPulse, Phone, Search, Users } from "lucide-react";
import { outlineButton, primaryButton, SearchInput } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Initials, Panel } from "@/components/dashboard/parts";
import { Picker } from "@/components/picker";
import { Stats } from "@/components/stats";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

// Sample records only.
const patients = [
  { name: "Asha Verma", age: 34, phone: "98XXXXXX01", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Ravi Kumar", age: 41, phone: "98XXXXXX02", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Neha Singh", age: 27, phone: "98XXXXXX03", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Imran Ali", age: 52, phone: "98XXXXXX04", doctor: "Dr. Iyer", visit: "26 Dec" },
  { name: "Priya Nair", age: 6, phone: "98XXXXXX05", doctor: "Dr. Iyer", visit: "24 Dec" },
  { name: "Meera Joshi", age: 63, phone: "98XXXXXX06", doctor: "Dr. Khan", visit: "21 Dec" },
];

const today = formatDate(TODAY, { day: "numeric", month: "short" });
/** Takes over the header search, which arrives as ?q= in the address. */
function HeaderSearch({ onQuery }: { onQuery: (q: string) => void }) {
  const q = useSearchParams().get("q");
  useEffect(() => {
    if (q !== null) onQuery(q);
  }, [q, onQuery]);
  return null;
}

export function PatientList() {
  const [query, setQuery] = useState("");
  const [doctor, setDoctor] = useState("all");
  const found = patients.filter((p) =>
    (doctor === "all" || p.doctor === doctor) && `${p.name} ${p.phone}`.toLowerCase().includes(query.trim().toLowerCase()));

  const stats = [
    { label: "Total patients", value: patients.length, icon: Users },
    { label: "Visited today", value: patients.filter((p) => p.visit === today).length, icon: CalendarCheck },
    { label: "Children", value: patients.filter((p) => p.age < 13).length, icon: Baby },
    { label: "Seniors 60+", value: patients.filter((p) => p.age >= 60).length, icon: HeartPulse },
  ];

  return (
    <>
      <Suspense>
        <HeaderSearch onQuery={setQuery} />
      </Suspense>
      <Stats items={stats} />

      <Panel className="flex flex-wrap items-center gap-2 md:gap-3 md:p-4 short:p-2">
        <SearchInput label="Search by name or phone" value={query} onChange={setQuery} className="flex-1" />
        <Picker
          label="Doctor" value={doctor} onChange={setDoctor} className="md:ml-auto md:w-48"
          options={[{ value: "all", label: "All doctors" }, ...doctors.map((d) => ({ value: d.name, label: d.name }))]}
        />
      </Panel>

      {!found.length && (
        <Panel className="flex flex-col items-center gap-3 py-10 md:py-12">
          <span className="flex size-14 items-center justify-center rounded-full bg-soft text-primary">
            <Search aria-hidden className="size-6" />
          </span>
          <p className="font-semibold">No patient found</p>
        </Panel>
      )}

      <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:-m-2 xl:min-h-0 xl:!shrink xl:grid-cols-3 xl:grow xl:auto-rows-[minmax(max-content,calc(50%-0.375rem))] xl:content-start xl:gap-3 xl:overflow-y-auto xl:p-2">
        {found.map((p) => (
          <li key={p.name} className="min-w-0">
            <Panel className="flex h-full flex-col justify-between gap-3 transition-all duration-200 hover:border-mid hover:shadow-lg md:p-4 short:gap-2 short:p-3">
              <div className="flex items-center gap-3">
                <Initials name={p.name} className="size-12 text-base short:size-10" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg leading-6 font-semibold tracking-tight">{p.name}</h2>
                  <p className="text-[13px] text-muted-foreground">{p.age} yrs</p>
                </div>
                {p.visit === today && <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold">Today</span>}
              </div>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {[["Doctor", p.doctor], ["Last visit", p.visit], ["Phone", p.phone]].map(([label, value]) => (
                  <div key={label} className="min-w-0 rounded-xl bg-soft/40 px-1 py-2">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="truncate text-[13px] font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${p.phone}`} aria-label={`Call ${p.name}`} className={cn(outlineButton, "short:h-9")}>
                  <Phone className="size-4" /> Call
                </a>
                <Link href="/appointments#new" aria-label={`Book an appointment for ${p.name}`} className={cn(primaryButton, "short:h-9")}>
                  <CalendarPlus className="size-4" /> Book
                </Link>
              </div>
            </Panel>
          </li>
        ))}
      </ul>
    </>
  );
}
