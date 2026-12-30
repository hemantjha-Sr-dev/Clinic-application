import { ListOrdered, Smartphone, Tv } from "lucide-react";

const features = [
  { label: "Live queue", icon: ListOrdered },
  { label: "Status on phone", icon: Smartphone },
  { label: "TV display", icon: Tv },
];

/** Waiting-room panel: the token being called and the ones after it. Sample numbers, decoration only. */
export function LoginArt() {
  return (
    <div aria-hidden className="flex w-full max-w-md flex-col items-center gap-8 text-center">
      <p className="text-4xl leading-tight font-extrabold tracking-tight text-balance xl:text-5xl">
        Every patient knows their turn.
      </p>

      <div className="w-full max-w-80 animate-token-in rounded-sheet bg-card p-6 text-foreground shadow-2xl">
        <p className="text-sm font-semibold text-muted-foreground">Now serving</p>
        <p className="my-2 text-8xl leading-none font-extrabold text-primary">12</p>
        <p className="text-sm font-semibold">Please go to Room 2</p>
        <div className="my-5 border-t-2 border-dashed border-input" />
        <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Next</p>
        <div className="grid grid-cols-3 gap-2">
          {[13, 14, 15].map((n) => (
            <span key={n} className="rounded-xl bg-soft py-2 text-lg font-bold text-primary">{n}</span>
          ))}
        </div>
      </div>

      <div className="grid w-full grid-cols-3 gap-3">
        {features.map(({ label, icon: Icon }) => (
          <div key={label} className="flex flex-col items-center gap-2 rounded-2xl bg-hero-panel px-2 py-3">
            <Icon className="size-5" />
            <span className="text-xs font-semibold">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
