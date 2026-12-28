/** Waiting-room panel: the token being called and the ones after it. Sample numbers, decoration only. */
export function LoginArt() {
  return (
    <div aria-hidden className="relative flex w-full max-w-md flex-col items-center gap-12">
      <p className="text-center text-4xl leading-tight font-extrabold tracking-tight text-balance lg:text-5xl">
        Every patient knows their turn.
      </p>

      <div className="relative w-full max-w-72">
        {/* rings spreading out from the ticket, like a call going round the waiting room */}
        {["size-[30rem]", "size-[44rem]", "size-[58rem]"].map((size) => (
          <div key={size} className={`absolute top-1/2 left-1/2 -z-10 -translate-1/2 rounded-full border border-hero-foreground/20 ${size}`} />
        ))}
      <div className="scale-112 -rotate-2 [filter:drop-shadow(0_4px_8px_color-mix(in_srgb,var(--hero-to)_40%,transparent))_drop-shadow(0_24px_32px_color-mix(in_srgb,color-mix(in_srgb,var(--hero-to)_60%,var(--foreground))_45%,transparent))]">
          {/* the two notches sit on the tear line, 5rem above the bottom */}
          <div className="animate-token-in rounded-sheet bg-card text-center text-foreground mask-intersect [mask-image:radial-gradient(circle_0.875rem_at_0_calc(100%-5rem),transparent_97%,black),radial-gradient(circle_0.875rem_at_100%_calc(100%-5rem),transparent_97%,black)]">
            <div className="px-6 pt-6 pb-6">
              <p className="text-sm font-semibold text-muted-foreground">Now serving</p>
              <p className="text-9xl leading-none font-extrabold tracking-wide text-primary">12</p>
              <p className="mt-2 text-sm font-semibold">Please go to Room 2</p>
            </div>
            <div className="mx-6 border-t-2 border-dashed border-input" />
            <div className="flex h-20 items-center justify-center gap-2 text-sm font-semibold">
              <span className="text-muted-foreground">Next</span>
              {[13, 14, 15].map((n) => (
                <span key={n} className="flex size-10 items-center justify-center rounded-full bg-soft text-primary">{n}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
