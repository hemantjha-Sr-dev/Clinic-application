import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { createAccount } from "@/server/accounts";
import { db } from "@/server/db";

declare module "next-auth" {
  interface Session { uid?: string; version?: number }
}

const credentials = z.object({ email: z.email().transform((e) => e.toLowerCase()), password: z.string().min(8).max(72) });

/** Finds or creates the account behind a verified Google profile. */
async function googleAccount(googleId: string, email: string, name: string) {
  const known = await db.user.findUnique({ where: { googleId } });
  if (known) return known;
  const sameEmail = await db.user.findUnique({ where: { email } });
  if (!sameEmail) return createAccount({ name, email, googleId });
  // Sign-up does not verify email addresses, so whoever set this password may not own the address.
  // Google has verified the owner: drop the password and end older sessions.
  return db.user.update({
    where: { id: sameEmail.id },
    data: { googleId, passwordHash: null, sessionVersion: { increment: 1 } },
  });
}

const GUEST_EMAIL = "guest@demo.invalid";

/** The one shared demo account, made on first use. Its clinic holds only what guests put in it. */
async function guestAccount() {
  const known = await db.user.findUnique({ where: { email: GUEST_EMAIL } });
  if (known) return known;
  const user = await createAccount({ name: "Guest", email: GUEST_EMAIL });
  await db.doctor.createMany({
    data: [{ clinicId: user.clinicId, name: "Dr. Sharma", room: "Room 1" }, { clinicId: user.clinicId, name: "Dr. Verma", room: "Room 2" }],
  });
  return user;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  trustHost: true,
  providers: [
    Google,
    // demo only: anyone can use this, with no password
    Credentials({
      id: "guest",
      credentials: {},
      async authorize() {
        const { id, name, email } = await guestAccount();
        return { id, name, email };
      },
    }),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(input) {
        const parsed = credentials.safeParse(input);
        if (!parsed.success) return null;
        const user = await db.user.findUnique({ where: { email: parsed.data.email } });
        if (!user?.passwordHash || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return null;
        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    signIn({ account, profile }) {
      return account?.provider !== "google" || profile?.email_verified === true;
    },
    // the token carries our own user id and session version
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "google" && profile?.email) {
        const found = await googleAccount(account.providerAccountId, profile.email.toLowerCase(), profile.name ?? "Staff");
        token.uid = found.id;
        token.version = found.sessionVersion;
      } else if (user?.id) {
        const found = await db.user.findUniqueOrThrow({ where: { id: user.id } });
        token.uid = found.id;
        token.version = found.sessionVersion;
      }
      return token;
    },
    session({ session, token }) {
      return { ...session, uid: token.uid as string | undefined, version: token.version as number | undefined };
    },
  },
});
