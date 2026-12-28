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
