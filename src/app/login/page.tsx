import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginArt } from "@/components/login-art";
import { LoginForm } from "@/components/login-form";
import { LoginHero } from "@/components/login-hero";
import { Brand } from "@/components/brand";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Sign in · Clinic Queue" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="page-wash grid min-h-dvh max-md:flex max-md:h-dvh max-md:flex-col max-md:overflow-y-auto lg:grid-cols-2">
      <LoginHero />
      {/* on phones the form is a sheet that rises over the picture */}
      <div className="flex p-4 max-md:relative max-md:-mt-8 max-md:flex-none max-md:p-0 md:p-8">
        <div className="card-surface m-auto w-full max-w-md rounded-sheet bg-card p-6 max-md:m-0 max-md:max-w-none max-md:rounded-t-[2rem] max-md:rounded-b-none max-md:border-0 max-md:px-6 max-md:pt-5 max-md:pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:p-8">
          <Brand plain solid className="mb-6 justify-center border-b pb-6 max-md:hidden" />
          <Suspense>
            <SignIn searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      {/* small screens keep just the form; the extra bottom padding lifts the group to the optical centre */}
      <div className="shine relative isolate m-4 hidden items-center justify-center overflow-hidden rounded-sheet p-8 text-hero-foreground lg:flex">
        <LoginArt />
      </div>
    </main>
  );
}

async function SignIn({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (await currentUser()) redirect("/dashboard");
  return <LoginForm failed={!!error} />;
}
