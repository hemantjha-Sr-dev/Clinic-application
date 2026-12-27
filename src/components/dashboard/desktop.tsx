"use client";

import Link from "next/link";
import { TodayAppointments } from "@/components/appointments/today";
import { PageHeader, pageContent } from "@/components/page-shell";
import { cn } from "@/lib/utils";
import { EmergencyAlert } from "./emergency-alert";
import { HourlyChart } from "./charts";
import { useDoctors } from "./live";
import { NowServing } from "./now-serving";
import { NextPatients, Panel, Progress } from "./parts";
import { SearchBar, StatCards, StatusPanel, WeeklyPanel } from "./sections";

export function DesktopDashboard() {
  const doctors = useDoctors();
  const serving = doctors[0];
  return (
    <div className={cn(pageContent, "hidden md:flex")}>
      <PageHeader title="Dashboard" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 flex flex-col gap-5 xl:col-span-1">
          <SearchBar />

          <EmergencyAlert />

          <StatCards />

          <Panel className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Doctor queues</h2>
              <Link href="/doctors" className="text-sm font-bold text-link">View more</Link>
            </div>
            <ul className="flex flex-col gap-4">
              {doctors.map((d) => (
                <li key={d.id}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="font-bold">{d.name}</span>
                    <span className="text-muted-foreground">{d.done} of {d.total} seen</span>
                  </div>
                  <Progress done={d.done} total={d.total} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <NowServing className="col-span-2 lg:col-span-1" />

        <StatusPanel className="col-span-2 lg:col-span-1" />

        <TodayAppointments className="col-span-2 xl:col-span-3" />

        <Panel className="col-span-2 flex flex-col xl:col-span-1">
          <h2 className="mb-3 text-lg font-bold">Patients per hour</h2>
          <div className="h-56">
            <HourlyChart />
          </div>
        </Panel>

        <WeeklyPanel className="col-span-2 lg:col-span-1" />

        <Panel className="col-span-2 lg:col-span-1">
          <h2 className="mb-4 text-lg font-bold">Next patients</h2>
          <NextPatients patients={serving.waiting.slice(0, 3)} />
        </Panel>
      </div>
    </div>
  );
}
