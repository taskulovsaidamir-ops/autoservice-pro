import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type AppDatabase = NeonHttpDatabase<typeof schema>;

let cachedDb: AppDatabase | null = null;

/**
 * Returns a lazily initialized Drizzle instance connected to Neon PostgreSQL.
 * Avoids throwing during build-time module evaluation when DATABASE_URL is absent.
 */
export function getDb(): AppDatabase {
  if (cachedDb) {
    return cachedDb;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL не задан. Проверьте .env.local и подключение к Neon PostgreSQL."
    );
  }

  const client = neon(databaseUrl);
  cachedDb = drizzle(client, { schema });
  return cachedDb;
}

export * from "./schema";
