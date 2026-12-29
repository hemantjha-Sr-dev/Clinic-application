import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // empty is fine for `prisma generate`; migrations need the real URL
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL || "" },
});
