"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { NOW } from "@/lib/clock";
import { hourly } from "./data";

const config = { patients: { label: "Patients", color: "var(--primary)" } } satisfies ChartConfig;

const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

// built once: the sample figures never change, so the chart gets the same array on every queue update
const now = Number(NOW.split(":")[0]);
const data = hourly.map((h) => ({ time: hourLabel(h.hour), patients: h.hour <= now ? h.patients : null }));

/** Patients per hour. Hours after now stay on the axis with no value. */
export function HourlyChart() {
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
        <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} interval={1} />
        <YAxis width={24} tickLine={false} axisLine={false} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area dataKey="patients" type="monotone" stroke="var(--color-patients)" strokeWidth={2.5} fill="url(#hourly-fill)" dot={{ r: 3, fill: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 5 }} />
      </AreaChart>
    </ChartContainer>
  );
}
