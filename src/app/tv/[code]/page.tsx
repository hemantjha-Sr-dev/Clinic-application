import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { Logo } from "@/components/logo";
import { TvBoard } from "@/components/tv-board";
import { dictionaries } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { doctorsToday } from "@/server/data";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "TV display · Clinic Queue" };

const languages = [{ id: "en", label: "English" }, { id: "hi", label: "हिन्दी" }] as const;

export default function TvPage({ params, searchParams }: PageProps<"/tv/[code]">) {
  return (
    <Suspense>
      <Display params={params} searchParams={searchParams} />
    </Suspense>
  );
}

// Token numbers only: patient names are never shown on a public screen.
// The language is in the address (?lang=hi), so a TV keeps it after a reload.
async function Display({ params, searchParams }: PageProps<"/tv/[code]">) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  await connection();
  const clinic = await db.clinic.findUnique({ where: { slug: code } });
  if (!clinic) notFound();
  const doctors = await doctorsToday(clinic);
  // the address wins over the language saved in settings
  const chosen = query.lang ?? clinic.tvLanguage;
  const lang = chosen === "hi" ? "hi" : "en";
  const t = dictionaries[lang];
  return (
    <main lang={lang} className="flex min-h-dvh flex-col gap-4 bg-linear-to-b from-hero-from to-hero-to to-20% p-4 text-hero-foreground md:gap-8 md:p-8">
      <AutoRefresh />
      <header className="flex items-center gap-3">
        <Logo className="size-12 shrink-0 rounded-xl ring-2 ring-hero-foreground/40 md:size-16" />
        <h1 className="text-2xl font-bold md:text-4xl">{t.nowServing}</h1>
        <nav aria-label={t.language} className="ml-auto flex shrink-0 gap-1 rounded-full bg-hero-panel p-1">
          {languages.map((l) => (
            <Link
              key={l.id} href={{ query: { lang: l.id } }} replace lang={l.id} aria-current={l.id === lang ? "true" : undefined}
              className={cn("rounded-full px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-hero-foreground md:px-4", l.id === lang && "bg-card text-card-foreground")}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <TvBoard t={t} doctors={doctors} />
      <p className="text-center md:text-2xl">{t.watch}</p>
    </main>
  );
}
