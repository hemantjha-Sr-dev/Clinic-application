import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

const create = () => new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// one client across dev reloads
const globals = globalThis as unknown as { prisma?: PrismaClient };
export const db = (globals.prisma ??= create());

/**
 * Runs reads and writes that depend on each other (next token number, free slot, call next)
 * as one serializable transaction, retrying when two of them collide.
 */
export async function atomic<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await db.$transaction(work, { isolationLevel: "Serializable" });
    } catch (error) {
      const code = error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "";
      const clash = code === "P2034" || code === "P2002" || /could not serialize|TransactionWriteConflict/i.test(String(error));
      if (!clash || attempt >= 5) throw error;
    }
  }
}
