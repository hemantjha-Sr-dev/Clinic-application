import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "@/auth";
import { db } from "./db";

/** The signed-in user with their clinic, or null. Checked against the database on every request. */
export const currentUser = cache(async () => {
  // Auth.js reads random values, which is only allowed once a request is here
  await connection();
  const session = await auth();
  if (!session?.uid) return null;
  const user = await db.user.findUnique({ where: { id: session.uid }, include: { clinic: true } });
  return user && user.sessionVersion === session.version ? user : null;
});

/** For every staff page and action. */
export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}
