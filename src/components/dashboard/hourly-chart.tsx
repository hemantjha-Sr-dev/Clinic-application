"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useClinic } from "@/components/clinic-context";

const config = { patients: { label: "Patients", color: "var(--primary)" } } satisfies ChartConfig;

const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

/** Patients per hour. Hours after now stay on the axis with no value. */
export function HourlyChart() {
  const { hourly, now } = useClinic();
  const current = Number(now.slice(0, 2));
  const data = hourly.map((h) => ({ time: hourLabel(h.hour), patients: h.hour <= current ? h.patients : null }));

  return (
    <ChartContainer config={config} className="aspect-auto h-full w-full">
      <AreaChart accessibilityLayer data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="hourly-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-patients)" stopOpacity={0.35} />
            <stop offset="1" stopColor="var(--color-patients)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" minTickGap={16} />
        <YAxis width={24} tickLine={false} axisLine={false} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area isAnimationActive={false} dataKey="patients" type="monotone" stroke="var(--color-patients)" strokeWidth={2.5} fill="url(#hourly-fill)" dot={{ r: 3, fill: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 5 }} />
      </AreaChart>
    </ChartContainer>
  );
}
