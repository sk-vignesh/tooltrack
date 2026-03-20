// Prisma v7 config — connection URLs moved here from schema.prisma
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts",
  },
  datasource: {
    // Direct connection (port 5432) for migrations, schema push, and seeding
    url: process.env.DIRECT_URL!,
  },
});
