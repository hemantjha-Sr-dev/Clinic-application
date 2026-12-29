import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { googleEnabled } from "@/auth";
import { LoginArt } from "@/components/login-art";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/brand";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Sign in · Clinic Queue" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col gap-4 p-6 md:p-8">
        <Brand plain className="mx-auto w-full max-w-sm gap-4" />
        <div className="m-auto w-full max-w-sm">
          <Suspense>
            <SignIn searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      {/* small screens keep just the form; the extra bottom padding lifts the group to the optical centre */}
      <div className="shine relative isolate m-4 hidden items-center justify-center overflow-hidden rounded-sheet p-8 pb-16 text-hero-foreground lg:flex">
        <LoginArt />
      </div>
    </main>
  );
}

async function SignIn({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (await currentUser()) redirect("/dashboard");
  return <LoginForm google={googleEnabled()} failed={!!error} />;
}
