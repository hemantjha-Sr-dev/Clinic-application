"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Custom select: no native controls. */
export function Picker({ label, value, onChange, options, className }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; className?: string;
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger aria-label={label} className={cn("w-full rounded-xl bg-card px-3 text-sm hover:bg-soft data-[size=default]:h-11 md:data-[size=default]:h-10", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => <SelectItem key={o.value} value={o.value} className="min-h-11 md:min-h-9">{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
