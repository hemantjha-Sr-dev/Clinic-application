import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TodayAppointments } from "@/components/appointments/today";
import { DesktopHeader } from "@/components/page-shell";
import { HourlyChart } from "./charts";
import { doctors } from "./data";
import { NextPatients, Panel, Progress } from "./parts";
import { Calendar, SearchBar, StatCards, StatusPanel, WeeklyPanel } from "./sections";

export function DesktopDashboard() {
  const serving = doctors[0];
  return (
    <div className="hidden p-6 md:block xl:p-8">
      <DesktopHeader title="Dashboard" />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 flex flex-col gap-5 xl:col-span-1">
          <SearchBar />

          <StatCards />

          <Panel className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Doctor queues</h2>
              <Link href="/doctors" className="text-sm font-bold text-link">View more</Link>
            </div>
            <ul className="flex flex-col gap-4">
              {doctors.map((d, i) => (
                <li key={d.id}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="font-bold">{d.name}</span>
                    <span className="text-muted-foreground">{d.done} of {d.total} seen</span>
                  </div>
                  <Progress done={d.done} total={d.total} alt={i % 2 === 0} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel className="flex flex-col overflow-hidden p-0 md:p-0">
          <Calendar />
          <div className="mt-auto bg-banner p-5 text-banner-foreground">
            <h2 className="text-xl font-black">Now serving token {serving.serving}</h2>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-sm">{serving.name}, {serving.room}</p>
              <button type="button" className="flex shrink-0 items-center gap-2 rounded-full bg-peach px-4 py-2 font-bold">
                Next <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </Panel>

        <StatusPanel />

        <TodayAppointments className="col-span-2 xl:col-span-3" />

        <Panel className="col-span-2 flex flex-col xl:col-span-1">
          <h2 className="mb-3 text-lg font-bold">Patients per hour</h2>
          <div className="h-56">
            <HourlyChart />
          </div>
        </Panel>

        <WeeklyPanel />

        <Panel>
          <h2 className="mb-4 text-lg font-bold">Next patients</h2>
          <NextPatients patients={serving.next} />
        </Panel>
      </div>
    </div>
  );
}
