/** Original drawing: a queue board with a receptionist and a patient. Colours follow the theme. */
export function LoginArt() {
  return (
    <svg viewBox="0 0 520 400" aria-hidden className="h-auto w-full">
      {/* soft shapes behind */}
      <path className="fill-soft" d="M60 250C20 170 90 80 180 95c40 7 55-55 140-50s80 70 130 80c70 14 70 110 30 150-30 30-90 40-200 40S90 310 60 250Z" />
      <circle cx="452" cy="62" r="10" className="fill-mid" />
      <circle cx="78" cy="70" r="24" className="fill-soft" />
      <path d="M78 46a24 24 0 0 1 24 24H78Z" className="fill-primary" />

      {/* screen */}
      <rect x="130" y="112" width="270" height="178" rx="14" className="fill-card stroke-primary" strokeWidth="3" />
      <path d="M144 112h22v178h-22a14 14 0 0 1-14-14V126a14 14 0 0 1 14-14Z" className="fill-primary" />
      {[136, 162, 188, 214].map((y) => <circle key={y} cx="148" cy={y} r="6" className="fill-primary-foreground" />)}
      {[138, 170, 202].map((y, i) => (
        <g key={y}>
          <rect x="182" y={y} width="112" height="24" rx="8" className={i ? "fill-muted" : "fill-soft"} />
          <circle cx="196" cy={y + 12} r="7" className="fill-primary" />
          <rect x="210" y={y + 9} width={[66, 52, 60][i]} height="6" rx="3" className="fill-mid" />
        </g>
      ))}
      <circle cx="345" cy="175" r="36" className="fill-mid" />
      <path d="M345 139a36 36 0 0 1 31 54l-31-18Z" className="fill-primary" />
      <rect x="182" y="242" width="200" height="30" rx="8" className="fill-muted" />
      <path d="M194 257h54l8-9 10 18 8-9h96" className="fill-none stroke-primary" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* medical cross badge */}
      <circle cx="400" cy="114" r="24" className="fill-primary" />
      <path d="M400 103v22M389 114h22" className="stroke-primary-foreground" strokeWidth="6" strokeLinecap="round" />

      {/* floor */}
      <path d="M40 352h440" className="stroke-border" strokeWidth="3" strokeLinecap="round" />

      {/* receptionist */}
      <g>
        <path d="M84 270h14l-2 80H84Zm24 0h14l4 80h-12Z" className="fill-foreground" />
        <rect x="76" y="200" width="52" height="78" rx="22" className="fill-primary" />
        <circle cx="102" cy="180" r="18" className="fill-mid" />
        <path d="M83 182c-2-30 40-30 38 0-8-2-12-8-13-12-5 7-15 11-25 12Z" className="fill-foreground" />
        <rect x="104" y="222" width="34" height="44" rx="5" className="fill-card stroke-primary" strokeWidth="3" />
        <path d="M112 234h18M112 244h18M112 254h12" className="stroke-mid" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* patient holding a token */}
      <g>
        <path d="M416 270h14l-4 80h-12Zm22 0h14l2 80h-12Z" className="fill-foreground" />
        <rect x="408" y="200" width="52" height="78" rx="22" className="fill-mid" />
        <circle cx="434" cy="180" r="18" className="fill-mid" />
        <path d="M416 178c0-28 36-28 36 0-12 0-24-4-28-10-1 5-4 8-8 10Z" className="fill-foreground" />
        <rect x="392" y="224" width="36" height="24" rx="5" className="fill-primary" />
        <text x="410" y="241" textAnchor="middle" className="fill-primary-foreground text-[14px] font-bold">12</text>
      </g>
    </svg>
  );
}
