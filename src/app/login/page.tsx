import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "Sign in · Clinic Queue" };

export default function LoginPage() {
  return (
    <PublicShell title="Clinic Queue" subtitle="Staff sign in">
      <LoginForm />
    </PublicShell>
  );
}
