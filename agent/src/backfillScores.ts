// Re-scores every dive in the database under the current RULESET_VERSION.
// Run this after changing a weight/threshold in scoring.ts so historical
// dives reflect the new ruleset (each dive's `ruleset_version` column still
// records which version actually produced its level — see CLAUDE.md §4).
import "dotenv/config";
import pg from "pg";
import { score, RULESET_VERSION } from "./scoring.js";
import { getHolderConcentrationExcludingLargest } from "./helius.js";

async function main() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  const { rows } = await client.query(`select mint, stage, top10_supply_pct, signals from dives`);
  console.log(`scoring ${rows.length} dives (ruleset ${RULESET_VERSION})...`);

  for (const row of rows) {
    const signals = row.signals ?? {};
    let top10SupplyPct = row.top10_supply_pct !== null ? Number(row.top10_supply_pct) : null;

    // Migrated-stage concentration needs the pool excluded (see
    // getHolderConcentrationExcludingLargest) — recompute live rather than
    // trust whatever was stored, in case it predates that fix.
    if (row.stage === "migrated") {
      try {
        top10SupplyPct = await getHolderConcentrationExcludingLargest(row.mint);
      } catch (err) {
        console.error(`  ${row.mint} recompute failed: ${(err as Error).message}`);
      }
    }

    const result = score({
      top10SupplyPct,
      devHoldingPct: (signals.devHoldingPct as number | null) ?? null,
      deployerHistory: (signals.deployerHistory as never) ?? null,
      bundleCount: Array.isArray(signals.bundles) ? signals.bundles.length : null,
      funderGroupCount: Array.isArray(signals.funderGroups) ? signals.funderGroups.length : null,
    });

    await client.query(
      `update dives set top10_supply_pct = $1, level = $2, ruleset_version = $3,
         signals = signals || jsonb_build_object('scoreReasons', $4::jsonb)
       where mint = $5 and stage = $6`,
      [top10SupplyPct, result.level, result.rulesetVersion, JSON.stringify(result.reasons), row.mint, row.stage]
    );

    console.log(
      `  ${row.mint.slice(0, 10)} ${row.stage.padEnd(14)} top10=${top10SupplyPct?.toFixed(1)}% -> ${result.level} (${result.points} pts)`
    );
  }

  await client.end();
  console.log("done");
}

main().catch((err) => {
  console.error("Backfill failed:", err.message);
  process.exit(1);
});
