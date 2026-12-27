import type { Metadata } from "next";
import { doctors } from "@/components/dashboard/data";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "TV display · Clinic Queue" };

// Token numbers only: patient names are never shown on a public screen.
export default function TvPage() {
  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-linear-to-b from-hero-from to-hero-to to-20% p-4 text-hero-foreground md:gap-8 md:p-8">
      <header className="flex items-center gap-3">
        <Logo className="size-12 shrink-0 rounded-xl ring-2 ring-hero-foreground/40 md:size-16" />
        <h1 className="text-2xl font-bold md:text-4xl">Now serving</h1>
      </header>
      <ul className="grid flex-1 gap-4 md:gap-8 lg:grid-cols-3">
        {doctors.map((d) => (
          <li key={d.id} className="flex min-w-0 flex-col items-center justify-center rounded-sheet bg-card p-6 text-center text-card-foreground">
            <h2 className="text-2xl font-bold md:text-4xl">{d.name}</h2>
            <p className="text-lg text-muted-foreground md:text-2xl">{d.room}</p>
            <p className="my-2 text-8xl font-black text-primary lg:text-[11vw] lg:leading-none">{d.serving}</p>
            <p className="rounded-full bg-soft px-5 py-2 text-lg font-semibold md:text-3xl">
              Next: {d.next.slice(0, 3).map((p) => p.token).join(", ")}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-center md:text-2xl">Please watch for your token number.</p>
    </main>
  );
}
