import { Logo } from "@/components/logo";

/** Frame for pages without staff navigation: login and patient screens. */
export function PublicShell({ title, subtitle, children }: {
  title: string; subtitle: string; children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col md:items-center md:justify-center md:p-8">
      <div className="flex flex-1 flex-col md:w-full md:max-w-md md:flex-none md:overflow-hidden md:rounded-sheet md:bg-background md:shadow-xl">
        <header className="flex flex-col items-center bg-linear-to-b from-hero-from to-hero-to to-30% px-4 pt-[calc(env(safe-area-inset-top)+2rem)] pb-14 text-center text-hero-foreground">
          <Logo className="size-14 rounded-2xl ring-2 ring-hero-foreground/40" />
          <h1 className="mt-4 max-w-full text-3xl font-bold break-words">{title}</h1>
          <p className="mt-1 text-sm">{subtitle}</p>
        </header>
        <div className="relative -mt-7 flex flex-1 flex-col gap-4 rounded-t-sheet bg-background p-4 md:p-6">{children}</div>
      </div>
    </main>
  );
}
