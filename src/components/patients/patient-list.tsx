"use client";

import { useState } from "react";
import { Phone, Search } from "lucide-react";
import { Initials, Panel } from "@/components/dashboard/parts";

// Sample records only.
const patients = [
  { name: "Asha Verma", age: 34, phone: "98XXXXXX01", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Ravi Kumar", age: 41, phone: "98XXXXXX02", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Neha Singh", age: 27, phone: "98XXXXXX03", doctor: "Dr. Mehta", visit: "27 Dec" },
  { name: "Imran Ali", age: 52, phone: "98XXXXXX04", doctor: "Dr. Iyer", visit: "26 Dec" },
  { name: "Priya Nair", age: 6, phone: "98XXXXXX05", doctor: "Dr. Iyer", visit: "24 Dec" },
  { name: "Meera Joshi", age: 63, phone: "98XXXXXX06", doctor: "Dr. Khan", visit: "21 Dec" },
];

export function PatientList() {
  const [query, setQuery] = useState("");
  const found = patients.filter((p) => `${p.name} ${p.phone}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center card-surface rounded-card bg-card px-4 py-3 md:px-5">
        <Search className="size-5 shrink-0" />
        <input
          type="search" aria-label="Search by name or phone" placeholder="Name or phone..."
          value={query} onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-1 placeholder:text-muted-foreground"
        />
      </div>
      {!found.length && <p className="py-8 text-center text-muted-foreground">No patient found.</p>}
      <ul className="grid gap-3 md:gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {found.map((p) => (
          <li key={p.name} className="min-w-0">
            <Panel className="flex items-center gap-3">
              <Initials name={p.name} className="size-12" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-bold">{p.name}</h2>
                <p className="truncate text-sm text-muted-foreground">{p.age} yrs · {p.doctor}</p>
                <p className="truncate text-sm text-muted-foreground">Last visit {p.visit}</p>
              </div>
              <a href={`tel:${p.phone}`} aria-label={`Call ${p.name}`} className="shrink-0 rounded-full bg-soft p-3">
                <Phone className="size-5" />
              </a>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
