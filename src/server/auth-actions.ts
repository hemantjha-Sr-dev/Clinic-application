"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { createAccount } from "./accounts";
import { db } from "./db";

const email = z.email("Enter a valid email").transform((e) => e.toLowerCase());
// bcrypt reads only the first 72 bytes
const password = z.string().min(8, "At least 8 characters").max(72, "At most 72 characters");

/** Signs in, or says why not. On success it redirects to the dashboard. */
export async function logIn(input: { email: string; password: string }) {
  try {
    await signIn("credentials", { ...input, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) return "Wrong email or password.";
    throw error; // the redirect
  }
}

export async function signUp(input: { name: string; email: string; password: string }) {
  const parsed = z.object({ name: z.string().trim().min(2, "Enter your name").max(60), email, password }).safeParse(input);
  if (!parsed.success) return parsed.error.issues[0].message;
  const { name, email: address } = parsed.data;
  if (await db.user.findUnique({ where: { email: address } })) return "This email already has an account. Sign in instead.";
  await createAccount({ name, email: address, passwordHash: await bcrypt.hash(parsed.data.password, 12) });
  return logIn({ email: address, password: parsed.data.password });
}

export async function googleSignIn() {
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function logOut() {
  await signOut({ redirectTo: "/login" });
}
