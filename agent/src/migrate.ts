import "dotenv/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Missing DATABASE_URL — copy .env.example to .env and fill it in.");
    process.exit(1);
  }

  const sql = readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

  await client.connect();
  console.log("Connected. Running schema.sql...");
  await client.query(sql);
  console.log("Done — tables ready: deployers, tokens, dives, follow_ups");
  await client.end();
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
