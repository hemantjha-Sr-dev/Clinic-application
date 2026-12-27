import type { Metadata } from "next";
import Link from "next/link";
import { softButton } from "@/components/controls";
import { doctors } from "@/components/dashboard/data";
import { Initials, Panel, Progress } from "@/components/dashboard/parts";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Doctors · Clinic Queue" };

export default function DoctorsPage() {
  return (
    <PageShell active="/doctors" title="Doctors" subtitle="Who is seeing patients today">
      <ul className="grid gap-3 md:gap-5 lg:grid-cols-3">
        {doctors.map((d, i) => (
          <li key={d.id} className="min-w-0">
            <Panel className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Initials name={d.name} className="size-14 text-lg" />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold">{d.name}</h2>
                  <p className="text-sm text-muted-foreground">{d.room}</p>
                </div>
              </div>
              <dl className="grid grid-cols-3 divide-x text-center">
                {[["Serving", d.serving], ["Waiting", d.total - d.done], ["Avg wait", `${d.avgWait}m`]].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-2xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <Progress done={d.done} total={d.total} alt={i % 2 === 0} />
              <Link href="/queue" className={softButton}>Open queue</Link>
            </Panel>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
