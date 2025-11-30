import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const globalForDb = globalThis as unknown as {
  connection?: ReturnType<typeof postgres>;
  db?: ReturnType<typeof drizzle>;
};

const connection =
  globalForDb.connection ??
  postgres(connectionString, {
    ssl: "require",
    max: 1,
  });

export const db = globalForDb.db ?? drizzle(connection);

if (!globalForDb.connection) {
  globalForDb.connection = connection;
  globalForDb.db = db;
}
