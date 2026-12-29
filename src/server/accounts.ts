import { randomBytes } from "node:crypto";
import { db } from "./db";

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "clinic";

/** A new account gets its own empty clinic. */
export function createAccount({ name, email, passwordHash, googleId }: {
  name: string; email: string; passwordHash?: string; googleId?: string;
}) {
  const clinic = `${name.split(" ")[0]}'s Clinic`;
  return db.user.create({
    data: {
      name, email, passwordHash, googleId,
      clinic: { create: { name: clinic, slug: `${slugify(clinic)}-${randomBytes(3).toString("hex")}` } },
    },
  });
}
