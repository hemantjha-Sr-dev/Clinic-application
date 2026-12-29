"use client";

import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { type ChartConfig, ChartContainer } from "@/components/ui/chart";

const config = { percent: { label: "Seen", color: "var(--primary)" } } satisfies ChartConfig;

/** A ring filled to the share of patients already seen, with the figure in the middle. */
export function SeenGauge({ percent }: { percent: number }) {
  return (
    <div className="relative size-full">
      <ChartContainer config={config} className="aspect-auto h-full w-full">
        <RadialBarChart data={[{ percent }]} innerRadius="76%" outerRadius="100%" startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar isAnimationActive={false} dataKey="percent" background cornerRadius={20} fill="var(--color-percent)" />
        </RadialBarChart>
      </ChartContainer>
      <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-xl leading-6 font-bold">
        {percent}%<span className="text-[11px] font-medium text-muted-foreground">seen</span>
      </p>
    </div>
  );
}
