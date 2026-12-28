import type { Metadata } from "next";
import { LoginArt } from "@/components/login-art";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/brand";

export const metadata: Metadata = { title: "Sign in · Clinic Queue" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh bg-card md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col gap-10 p-6 md:p-10">
        <Brand />
        <div className="m-auto w-full max-w-sm">
          <LoginForm />
        </div>
      </div>
      {/* phones keep just the form */}
      <div className="shine relative isolate m-3 hidden items-center justify-center overflow-hidden rounded-sheet p-8 text-hero-foreground md:flex">
        {/* rings spreading out, like a call going round the waiting room */}
        {["size-[30rem]", "size-[44rem]", "size-[58rem]"].map((size) => (
          <div key={size} aria-hidden className={`absolute top-1/2 left-1/2 -z-10 -translate-1/2 rounded-full border border-hero-foreground/10 ${size}`} />
        ))}
        <LoginArt />
      </div>
    </main>
  );
}
