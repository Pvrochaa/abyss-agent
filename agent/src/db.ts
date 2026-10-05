import pg from "pg";

const connectionString = process.env.DATABASE_URL;

export const pool = connectionString
  ? new pg.Pool({ connectionString, ssl: { rejectUnauthorized: false } })
  : null;

function requirePool(): pg.Pool {
  if (!pool) throw new Error("DATABASE_URL is not set");
  return pool;
}

export async function upsertDeployerOnLaunch(wallet: string) {
  await requirePool().query(
    `insert into deployers (wallet, launches_count)
     values ($1, 1)
     on conflict (wallet) do update
       set launches_count = deployers.launches_count + 1,
           last_launch_at = now()`,
    [wallet]
  );
}

export async function incrementDeployerStage(
  wallet: string,
  column: "final_stretch_count" | "migrated_count"
) {
  await requirePool().query(
    `update deployers set ${column} = ${column} + 1 where wallet = $1`,
    [wallet]
  );
}

export async function insertToken(params: {
  mint: string;
  creator: string;
  bondingCurveKey: string;
  symbol?: string | null;
  name?: string | null;
}) {
  await requirePool().query(
    `insert into tokens (mint, creator, bonding_curve_key, symbol, name)
     values ($1, $2, $3, $4, $5)
     on conflict (mint) do nothing`,
    [params.mint, params.creator, params.bondingCurveKey, params.symbol ?? null, params.name ?? null]
  );
}

/**
 * Guarantees a row exists in `tokens` before we insert a dive — a migration
 * (or even a final_stretch, in principle) can arrive for a mint whose
 * creation event we never saw, e.g. it launched before this process started.
 */
export async function ensureTokenExists(mint: string) {
  await requirePool().query(
    `insert into tokens (mint) values ($1) on conflict (mint) do nothing`,
    [mint]
  );
}

export async function markTokenStage(mint: string, column: "final_stretch_at" | "migrated_at") {
  await requirePool().query(`update tokens set ${column} = now() where mint = $1`, [mint]);
}

export async function insertDive(params: {
  mint: string;
  stage: "final_stretch" | "migrated";
  top10SupplyPct: number | null;
  signals: Record<string, unknown>;
  level?: string | null;
  rulesetVersion?: string | null;
  report?: string | null;
}) {
  await requirePool().query(
    `insert into dives (mint, stage, top10_supply_pct, signals, level, ruleset_version, report)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (mint, stage) do update
       set top10_supply_pct = excluded.top10_supply_pct,
           signals = excluded.signals,
           level = excluded.level,
           ruleset_version = excluded.ruleset_version,
           -- keep an existing report rather than paying for a new one
           report = coalesce(dives.report, excluded.report)`,
    [
      params.mint,
      params.stage,
      params.top10SupplyPct,
      JSON.stringify(params.signals),
      params.level ?? null,
      params.rulesetVersion ?? null,
      params.report ?? null,
    ]
  );
}

export type DiveSignals = {
  stage: "final_stretch" | "migrated";
  signals: Record<string, unknown>;
};

export async function getDive(mint: string, stage: "final_stretch" | "migrated"): Promise<DiveSignals | null> {
  const result = await requirePool().query<{ stage: "final_stretch" | "migrated"; signals: Record<string, unknown> }>(
    `select stage, signals from dives where mint = $1 and stage = $2`,
    [mint, stage]
  );
  return result.rows[0] ?? null;
}

export type DeployerStats = {
  launchesCount: number;
  finalStretchCount: number;
  migratedCount: number;
  firstSeenAt: string;
};

export async function getDeployerStats(wallet: string): Promise<DeployerStats | null> {
  const result = await requirePool().query<{
    launches_count: number;
    final_stretch_count: number;
    migrated_count: number;
    first_seen_at: string;
  }>(
    `select launches_count, final_stretch_count, migrated_count, first_seen_at
     from deployers where wallet = $1`,
    [wallet]
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    launchesCount: row.launches_count,
    finalStretchCount: row.final_stretch_count,
    migratedCount: row.migrated_count,
    firstSeenAt: row.first_seen_at,
  };
}

export async function getSymbolForMint(mint: string): Promise<string | null> {
  const result = await requirePool().query<{ symbol: string | null }>(
    `select symbol from tokens where mint = $1`,
    [mint]
  );
  return result.rows[0]?.symbol ?? null;
}

export async function getCreatorForMint(mint: string): Promise<string | null> {
  const result = await requirePool().query<{ creator: string }>(
    `select creator from tokens where mint = $1`,
    [mint]
  );
  return result.rows[0]?.creator ?? null;
}
