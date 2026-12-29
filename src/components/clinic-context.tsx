"use client";

import { createContext, useContext } from "react";
import { formatDate } from "@/lib/format";
import type { ClinicData } from "@/lib/types";
import { AutoRefresh } from "./auto-refresh";
import { GlobalLoader } from "./global-loader";

const ClinicContext = createContext<ClinicData | null>(null);

/** Hands the clinic's data to every staff screen and keeps it fresh. */
export function ClinicProvider({ data, children }: { data: ClinicData; children: React.ReactNode }) {
  return (
    <ClinicContext value={data}>
      <AutoRefresh />
      <GlobalLoader />
      {children}
    </ClinicContext>
  );
}

export function useClinic() {
  const data = useContext(ClinicContext);
  if (!data) throw new Error("useClinic needs ClinicProvider");
  return data;
}

export function TodayLabel() {
  return formatDate(useClinic().today, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
