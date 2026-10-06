import "server-only";
import pg from "pg";
import type { LevelId } from "./levels";

declare global {
  var _abyssPool: pg.Pool | undefined;
}

// Reused across hot-reloads/invocations in the same runtime instead of
// opening a fresh pool per request — the pooler has its own connection cap.
const pool =
  global._abyssPool ??
  (global._abyssPool = process.env.DATABASE_URL
    ? new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
    : undefined);

export type DiveRow = {
  mint: string;
  symbol: string | null;
  stage: "final_stretch" | "migrated";
  level: LevelId | null;
  top10SupplyPct: number | null;
  signals: Record<string, unknown>;
  report: string | null;
  rulesetVersion: string | null;
  createdAt: string;
};

export async function getRecentDives(limit = 50): Promise<DiveRow[]> {
  if (!pool) return [];
  const result = await pool.query(
    `select d.mint, t.symbol, d.stage, d.level, d.top10_supply_pct, d.signals, d.report, d.ruleset_version, d.created_at
     from dives d
     left join tokens t on t.mint = d.mint
     order by d.created_at desc
     limit $1`,
    [limit]
  );
  return result.rows.map(mapDiveRow);
}

export async function getDivesForMint(mint: string): Promise<DiveRow[]> {
  if (!pool) return [];
  const result = await pool.query(
    `select d.mint, t.symbol, d.stage, d.level, d.top10_supply_pct, d.signals, d.report, d.ruleset_version, d.created_at
     from dives d
     left join tokens t on t.mint = d.mint
     where d.mint = $1
     order by d.created_at asc`,
    [mint]
  );
  return result.rows.map(mapDiveRow);
}

export type LedgerStats = {
  totalDives: number;
  totalTokens: number;
  totalDeployers: number;
};

export async function getLedgerStats(): Promise<LedgerStats> {
  if (!pool) return { totalDives: 0, totalTokens: 0, totalDeployers: 0 };
  const result = await pool.query<{ dives: string; tokens: string; deployers: string }>(
    `select
       (select count(*) from dives) as dives,
       (select count(*) from tokens) as tokens,
       (select count(*) from deployers) as deployers`
  );
  const row = result.rows[0];
  return {
    totalDives: Number(row?.dives ?? 0),
    totalTokens: Number(row?.tokens ?? 0),
    totalDeployers: Number(row?.deployers ?? 0),
  };
}

function mapDiveRow(row: {
  mint: string;
  symbol: string | null;
  stage: "final_stretch" | "migrated";
  level: string | null;
  top10_supply_pct: string | null;
  signals: Record<string, unknown>;
  report: string | null;
  ruleset_version: string | null;
  created_at: string;
}): DiveRow {
  return {
    mint: row.mint,
    symbol: row.symbol,
    stage: row.stage,
    level: (row.level as LevelId) ?? null,
    top10SupplyPct: row.top10_supply_pct !== null ? Number(row.top10_supply_pct) : null,
    signals: row.signals ?? {},
    report: row.report,
    rulesetVersion: row.ruleset_version,
    createdAt: row.created_at,
  };
}
