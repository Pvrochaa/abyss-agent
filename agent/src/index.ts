import "dotenv/config";
import { PumpPortalClient } from "./pumpportal.js";
import { CurveTracker } from "./curveTracker.js";
import { getHolderConcentration, getHolderConcentrationExcludingLargest } from "./helius.js";
import { getDevHoldingPct, getEarlyBuyers, detectBundles, buildFunderGraph } from "./wallets.js";
import { score as scoreSignals } from "./scoring.js";
import { generateReport, type ReportResult } from "./report.js";
import * as db from "./db.js";

if (!process.env.HELIUS_API_KEY) {
  console.error("Missing HELIUS_API_KEY — copy .env.example to .env and fill it in.");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL — copy .env.example to .env and fill it in.");
  process.exit(1);
}

const pumpPortal = new PumpPortalClient();
const tracker = new CurveTracker();

function log(event: string, data: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...data }));
}

function logError(event: string, mint: string, err: unknown) {
  log(event, { mint, error: (err as Error).message });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * A transient fallback (quota/overload) must not be written as if it were
 * final — insertDive's coalesce keeps the first report forever, so writing
 * dry text during an outage would lock it in even after the provider
 * recovers. Leaving it null here means `npm run backfill-reports` can fill
 * it in properly once the provider is back (see report.ts for why).
 */
function reportTextForStorage(report: ReportResult): string | null {
  return report.transient ? null : report.text;
}

/**
 * Right at migration, Helius's indexer sometimes hasn't caught up with the
 * new token accounts yet ("could not find account" / "not a Token mint").
 * One short retry clears some of these; if it still fails, we'd rather
 * persist the dive with no concentration number than lose the record
 * entirely (holder data is enrichment, not the event itself).
 */
async function withRetry<T>(fn: () => Promise<T>, mint: string): Promise<T | null> {
  try {
    return await fn();
  } catch {
    await sleep(4000);
    try {
      return await fn();
    } catch (err) {
      logError("holder_concentration_failed", mint, err);
      return null;
    }
  }
}

pumpPortal.on("connected", () => log("pumpportal_connected", {}));
pumpPortal.on("disconnected", () => log("pumpportal_disconnected", {}));

pumpPortal.on("newToken", async (token) => {
  if (token.is_mayhem_mode) {
    log("token_skipped_mayhem_mode", { mint: token.mint });
  } else {
    tracker.track(token.mint, token.bondingCurveKey, token.traderPublicKey);
  }

  log("token_created", {
    mint: token.mint,
    creator: token.traderPublicKey,
    symbol: token.symbol,
    tracking: tracker.size,
  });

  if (!token.bondingCurveKey) return; // nothing worth persisting without it

  try {
    await db.upsertDeployerOnLaunch(token.traderPublicKey);
    await db.insertToken({
      mint: token.mint,
      creator: token.traderPublicKey,
      bondingCurveKey: token.bondingCurveKey,
      symbol: token.symbol,
      name: token.name,
    });
  } catch (err) {
    logError("token_persist_failed", token.mint, err);
  }
});

pumpPortal.on("migration", async (migration) => {
  tracker.untrack(migration.mint);
  log("token_migrated", { mint: migration.mint, pool: migration.pool });

  try {
    await db.ensureTokenExists(migration.mint);

    // Excludes the single largest holder — by this point that's reliably
    // the fresh PumpSwap pool, not a real wallet (see getHolderConcentrationExcludingLargest).
    const top10SupplyPct = await withRetry(() => getHolderConcentrationExcludingLargest(migration.mint), migration.mint);
    const creator = await db.getCreatorForMint(migration.mint);

    const [devHoldingPct, deployerHistory, priorDive] = await Promise.all([
      creator ? getDevHoldingPct(migration.mint, creator).catch(() => null) : Promise.resolve(null),
      creator ? db.getDeployerStats(creator) : Promise.resolve(null),
      db.getDive(migration.mint, "final_stretch"),
    ]);

    // Bundles and shared-funder groups are about who bought early — that
    // doesn't change after migration, so reuse the final-stretch read
    // instead of re-walking transaction history for the same answer.
    const bundleCount = (priorDive?.signals.bundles as unknown[] | undefined)?.length ?? null;
    const funderGroupCount = (priorDive?.signals.funderGroups as unknown[] | undefined)?.length ?? null;

    const result = scoreSignals({ top10SupplyPct, devHoldingPct, deployerHistory, bundleCount, funderGroupCount });
    const symbol = await db.getSymbolForMint(migration.mint);
    const report = await generateReport({ symbol, stage: "migrated", score: result });

    log("migration_snapshot", {
      mint: migration.mint,
      top10SupplyPct,
      devHoldingPct,
      level: result.level,
      points: result.points,
      reportSource: report.source,
      reportNote: report.note,
    });

    await db.markTokenStage(migration.mint, "migrated_at");
    await db.insertDive({
      mint: migration.mint,
      stage: "migrated",
      top10SupplyPct,
      signals: {
        pool: migration.pool ?? null,
        devHoldingPct,
        deployerHistory,
        scoreReasons: result.reasons,
        reportSource: report.source,
      },
      level: result.level,
      rulesetVersion: result.rulesetVersion,
      report: reportTextForStorage(report),
    });

    if (creator) await db.incrementDeployerStage(creator, "migrated_count");
  } catch (err) {
    logError("migration_persist_failed", migration.mint, err);
  }
});

tracker.on("finalStretch", async (hit) => {
  log("final_stretch", {
    mint: hit.mint,
    creator: hit.creator,
    progress: Math.round(hit.progress * 1000) / 10, // one decimal, as %
  });

  try {
    const [top10SupplyPct, devHoldingPct, deployerHistory] = await Promise.all([
      getHolderConcentration(hit.mint),
      getDevHoldingPct(hit.mint, hit.creator),
      db.getDeployerStats(hit.creator),
    ]);

    const earlyBuyers = await getEarlyBuyers(hit.bondingCurveKey, hit.mint);
    const bundles = detectBundles(earlyBuyers);
    const funderGroups = await buildFunderGraph(earlyBuyers);

    const result = scoreSignals({
      top10SupplyPct,
      devHoldingPct,
      deployerHistory,
      bundleCount: bundles.length,
      funderGroupCount: funderGroups.length,
    });

    const symbol = await db.getSymbolForMint(hit.mint);
    const report = await generateReport({ symbol, stage: "final_stretch", score: result });

    log("final_stretch_snapshot", {
      mint: hit.mint,
      top10SupplyPct,
      devHoldingPct,
      deployerHistory,
      earlyBuyerCount: earlyBuyers.length,
      bundleCount: bundles.length,
      funderGroupCount: funderGroups.length,
      level: result.level,
      points: result.points,
      reportSource: report.source,
      reportNote: report.note,
    });

    await db.markTokenStage(hit.mint, "final_stretch_at");
    await db.insertDive({
      mint: hit.mint,
      stage: "final_stretch",
      top10SupplyPct,
      signals: {
        curveProgress: hit.progress,
        devHoldingPct,
        deployerHistory,
        earlyBuyers,
        bundles,
        funderGroups,
        scoreReasons: result.reasons,
        reportSource: report.source,
      },
      level: result.level,
      rulesetVersion: result.rulesetVersion,
      report: reportTextForStorage(report),
    });
    await db.incrementDeployerStage(hit.creator, "final_stretch_count");
  } catch (err) {
    logError("final_stretch_persist_failed", hit.mint, err);
  }
});

tracker.start();
pumpPortal.connect();

setInterval(() => {
  log("tracker_stats", { tracked: tracker.size, due: tracker.dueCount });
}, 30_000);

process.on("SIGINT", async () => {
  pumpPortal.close();
  tracker.stop();
  await db.pool?.end();
  process.exit(0);
});
