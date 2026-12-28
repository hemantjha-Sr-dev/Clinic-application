import { NOW } from "@/lib/clock";
import { hourly } from "./data";

const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

/** Line and area chart of patients per hour. Hours after now stay on the axis with no value. */
export function HourlyChart() {
  const now = Number(NOW.split(":")[0]);
  const top = Math.ceil(Math.max(...hourly.map((h) => h.patients)) / 4) * 4;
  const points = hourly
    .map((h, i) => ({ ...h, x: (i / (hourly.length - 1)) * 100, y: 100 - (h.patients / top) * 100 }))
    .filter((p) => p.hour <= now);
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div role="img" aria-label={points.map((p) => `${hourLabel(p.hour)}: ${p.patients}`).join(", ")} className="flex h-full gap-2 text-xs text-muted-foreground">
      <div aria-hidden className="flex flex-col justify-between pb-5 text-right leading-none">
        <span>{top}</span><span>{top / 2}</span><span>0</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col pr-2">
        <div className="relative min-h-0 flex-1">
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            <span className="border-t border-dashed" /><span className="border-t border-dashed" /><span className="border-t" />
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
            {points.length > 1 && <polygon points={`0,100 ${line} ${points.at(-1)!.x},100`} className="fill-primary/12" />}
            <polyline points={line} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary stroke-2" />
          </svg>
          {points.map((p) => (
            <span
              key={p.hour} title={`${hourLabel(p.hour)}: ${p.patients} patients`}
              className="absolute size-2 -translate-1/2 rounded-full border-2 border-primary bg-card"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            />
          ))}
        </div>
        <div aria-hidden className="relative h-5">
          {hourly.map((h, i) => i % 2 === 0 && (
            <span key={h.hour} className="absolute top-1 -translate-x-1/2 whitespace-nowrap first:translate-x-0" style={{ left: `${(i / (hourly.length - 1)) * 100}%` }}>
              {hourLabel(h.hour)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type Slice = { label: string; count: number; color: string };

export function StatusDonut({ statuses }: { statuses: Slice[] }) {
  const total = statuses.reduce((n, s) => n + s.count, 0) || 1;
  return (
    <svg viewBox="0 0 36 36" aria-hidden className="size-full -rotate-90 fill-none stroke-[5]">
      {statuses.map((s, i) => {
        const before = statuses.slice(0, i).reduce((n, x) => n + x.count, 0);
        const length = (s.count / total) * 100;
        return (
          <circle
            key={s.label} cx="18" cy="18" r="15" pathLength="100" stroke={s.color}
            strokeDasharray={`${Math.max(length - 1, 0)} 100`} strokeDashoffset={-(before / total) * 100}
          >
            <title>{`${s.label}: ${s.count}`}</title>
          </circle>
        );
      })}
    </svg>
  );
}
