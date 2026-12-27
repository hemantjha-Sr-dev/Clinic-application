"use client";

import { Suspense, useId } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { hourly, weekly } from "./data";

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };
const tooltip = {
  background: "var(--popover)", border: "1px solid var(--border)",
  borderRadius: 8, color: "var(--popover-foreground)", fontSize: 12,
};
const size = { width: 320, height: 160 };

function HourlyChartPlot() {
  const fill = useId();
  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={size}>
      <AreaChart data={hourly} margin={{ top: 8, right: 16, left: -28, bottom: 0 }}>
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" />
        <XAxis dataKey="hour" tick={tick} tickLine={false} axisLine={false} />
        <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltip} />
        <Area isAnimationActive={false}
          type="monotone" dataKey="patients" name="Patients" stroke="var(--primary)" strokeWidth={2}
          fill={`url(#${fill})`} dot={{ r: 3, fill: "var(--card)" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function WeeklyChartPlot() {
  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={size}>
      <BarChart data={weekly} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="day" tick={tick} tickLine={false} axisLine={false} interval={0} />
        <Tooltip contentStyle={tooltip} cursor={false} />
        <Bar isAnimationActive={false} dataKey="patients" name="Patients" barSize={8} radius={4}>
          {weekly.map((d, i) => (
            <Cell key={d.day} fill={i === weekly.length - 1 ? "var(--primary)" : "var(--mid)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

type Slice = { label: string; count: number; color: string };

function StatusDonutPlot({ statuses }: { statuses: Slice[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" initialDimension={size}>
      <PieChart>
        <Pie isAnimationActive={false} data={statuses} dataKey="count" nameKey="label" innerRadius="52%" outerRadius="100%" paddingAngle={3}>
          {statuses.map((s) => (
            <Cell key={s.label} fill={s.color} stroke="none" />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltip} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Recharts generates random ids, so under cacheComponents each chart needs a Suspense boundary.
export function HourlyChart() {
  return <Suspense><HourlyChartPlot /></Suspense>;
}

export function WeeklyChart() {
  return <Suspense><WeeklyChartPlot /></Suspense>;
}

export function StatusDonut({ statuses }: { statuses: Slice[] }) {
  return <Suspense><StatusDonutPlot statuses={statuses} /></Suspense>;
}
