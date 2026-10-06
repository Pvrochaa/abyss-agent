// Fills in `report` for dives that don't have one yet.
//
// Deliberately skips dives whose generation failed for a transient reason
// (quota, provider overload): insertDive keeps the first report forever, so
// writing the dry fallback during an outage would permanently lock in the
// degraded text. Re-run this once the provider is available again.
import "dotenv/config";
import pg from "pg";
import { generateReport } from "./report.js";
import type { ScoreReason } from "./scoring.js";

async function main() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  const { rows } = await client.query(
    `select d.mint, d.stage, d.level, d.ruleset_version, d.signals, t.symbol
     from dives d left join tokens t on t.mint = d.mint
     where d.report is null and d.signals ? 'scoreReasons'`
  );
  console.log(`${rows.length} dives without a report`);

  let written = 0;
  let skipped = 0;

  for (const row of rows) {
    const reasons = (row.signals.scoreReasons ?? []) as ScoreReason[];
    const result = await generateReport({
      symbol: row.symbol,
      stage: row.stage,
      score: {
        level: row.level,
        points: reasons.reduce((sum, r) => sum + r.points, 0),
        rulesetVersion: row.ruleset_version ?? "v0.1",
        reasons,
      },
    });

    if (result.transient) {
      console.log(`  ${row.mint.slice(0, 10)} skipped (${result.note})`);
      skipped++;
      continue;
    }

    await client.query(
      `update dives set report = $1, signals = signals || jsonb_build_object('reportSource', $2::text)
       where mint = $3 and stage = $4`,
      [result.text, result.source, row.mint, row.stage]
    );
    console.log(`  ${row.mint.slice(0, 10)} ${row.stage.padEnd(14)} [${result.source}] ${result.text.slice(0, 80)}`);
    written++;
  }

  await client.end();
  console.log(`done — ${written} written, ${skipped} skipped for retry`);
}

main().catch((err) => {
  console.error("Backfill failed:", err.message);
  process.exit(1);
});
