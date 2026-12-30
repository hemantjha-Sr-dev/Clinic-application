"use client";

import { usePathname } from "next/navigation";
import { Panel } from "@/components/dashboard/parts";
import { Skeleton } from "@/components/loading-page";
import { pageContent } from "@/components/page-shell";
import { cn } from "@/lib/utils";

/** A card's icon and heading. */
function Title() {
  return (
    <div className="mb-3 flex items-center gap-3 xl:mb-2">
      <Skeleton className="size-9" />
      <Skeleton className="h-4 w-32 !rounded-full" />
    </div>
  );
}

/** A list row in outline: avatar, two lines of text and a status pill. */
const people = (count: number, className?: string) => Array.from({ length: count }, (_, i) => (
  <div key={i} className={cn("flex h-12 items-center gap-3 rounded-xl bg-soft/40 px-3", className)}>
    <Skeleton className="size-8 shrink-0 !rounded-full" />
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <Skeleton className={cn("h-3 !rounded-full", i % 2 ? "w-1/3" : "w-2/5")} />
      <Skeleton className="h-2.5 w-1/4 !rounded-full" />
    </div>
    <Skeleton className="h-6 w-16 shrink-0 !rounded-full" />
  </div>
));

/** A small figure tile: a number over its label. */
const tiles = (count: number) => Array.from({ length: count }, (_, i) => (
  <div key={i} className="flex flex-col items-center gap-1.5 rounded-xl bg-soft/40 px-3 py-2">
    <Skeleton className="h-4 w-8 !rounded-full" />
    <Skeleton className="h-2.5 w-12 !rounded-full" />
  </div>
));

/** A donut chart's ring, hollow in the middle. */
const ring = (size: string) => <div className={cn("shimmer rounded-full [mask-image:radial-gradient(closest-side,transparent_68%,black_70%)]", size)} />;

const rows = (count: number, className: string) => Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />);

/** Same grid and card sizes as the dashboard, so nothing jumps when the data arrives. */
function DashboardSkeleton() {
  return (
    <div className={cn(pageContent, "pb-28 md:pb-6 xl:h-[calc(100dvh-7rem)] xl:gap-3 xl:overflow-hidden xl:pt-1 xl:pb-4")}>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-[280px_minmax(0,1fr)_280px] xl:grid-rows-[auto_minmax(0,1fr)] xl:items-stretch xl:gap-3 2xl:grid-cols-[340px_minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 lg:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:mb-1">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 !rounded-full" />
            <Skeleton className="h-10 w-44 !rounded-full" />
          </div>
        </div>

        <div className="order-2 flex min-w-0 flex-col gap-4 lg:order-1 lg:col-span-2 xl:order-none xl:col-span-1 xl:col-start-2 xl:row-start-2 xl:min-h-0 xl:gap-3">
          <Panel className="md:p-4">
            <Title />
            <div className="flex flex-col gap-2">
              <Skeleton className="mb-1 h-3 w-full !rounded-full" />
              {people(4)}
            </div>
          </Panel>
          <div className="grid gap-4 md:grid-cols-2 xl:grow xl:gap-3">
            <Panel className="flex flex-col md:p-4">
              <Title />
              <div className="flex flex-col gap-2">{people(3)}</div>
            </Panel>
            <Panel className="flex flex-col md:p-4">
              <Title />
              <div className="flex flex-1 items-center justify-center py-1">
                {ring("size-28")}
              </div>
              <div className="grid grid-cols-2 gap-2">{tiles(4)}</div>
            </Panel>
          </div>
        </div>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2 xl:order-none xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:gap-3">
          <div className="flex flex-col gap-4 xl:h-[25.625rem] xl:gap-3">
            <Panel className="flex flex-col gap-2 md:p-3">{people(3, "h-16")}</Panel>
            <Panel className="md:p-4 xl:min-h-0 xl:flex-1">
              <Title />
              {people(1, "h-14")}
            </Panel>
          </div>
          <Panel className="flex flex-col md:p-4 xl:grow">
            <Title />
            <div className="flex flex-1 items-center justify-center py-2">
              {ring("size-32")}
            </div>
            <div className="grid grid-cols-3 gap-2">{tiles(3)}</div>
          </Panel>
        </div>

        <div className="order-3 flex min-w-0 flex-col gap-4 xl:order-none xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:gap-3">
          <Panel className="flex flex-col md:p-4 xl:h-[25.625rem]">
            <Title />
            <div className="flex flex-1 flex-col gap-2">{people(3, "h-auto min-h-24 flex-1")}</div>
          </Panel>
          <Panel className="flex flex-col md:p-4 xl:grow">
            <Title />
            <div className="flex h-48 items-end gap-2 xl:h-auto xl:min-h-28 xl:flex-1">
              {["h-1/3", "h-1/2", "h-2/3", "h-full", "h-3/5", "h-2/5", "h-1/4"].map((height) => <Skeleton key={height} className={cn("flex-1", height)} />)}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/** Shown while the clinic's data loads. The real header needs that data, so this draws its own. */
export function StaffSkeleton() {
  const dashboard = usePathname() === "/dashboard";
  return (
    <div aria-busy className="min-h-dvh">
      <span className="sr-only">Loading</span>
      <div className="mx-auto hidden h-28 w-full max-w-[1920px] items-end gap-4 px-6 pb-3 md:flex">
        <Skeleton className="h-12 w-52 self-start !mt-3" />
        <div className="flex flex-1 justify-center">
          <Skeleton className="h-11 w-full max-w-md !rounded-full" />
        </div>
        <div className="flex gap-2">
          {rows(3, "size-10 !rounded-full")}
        </div>
      </div>
      {dashboard ? <DashboardSkeleton /> : (
        <div className={cn(pageContent)}>
          <Skeleton className="h-11 w-48" />
          <Skeleton className="h-20" />
          {rows(4, "h-16")}
        </div>
      )}
    </div>
  );
}
