// Deterministic, versioned scoring rules. No model ever picks the level —
// this function does, from numbers it can show its work on. Bump
// RULESET_VERSION whenever a weight or threshold changes, and never mutate
// the meaning of an existing version: old dives stay readable against the
// ruleset they were scored under (see CLAUDE.md §4 and §11b).
export const RULESET_VERSION = "v0.1";

export type Level = "surface" | "twilight" | "midnight" | "abyss";

export type DeployerHistory = {
  launchesCount: number;
  finalStretchCount: number;
  migratedCount: number;
} | null;

export type ScoreInput = {
  top10SupplyPct: number | null;
  devHoldingPct: number | null;
  deployerHistory: DeployerHistory;
  bundleCount: number | null;
  funderGroupCount: number | null;
};

export type ScoreReason = {
  signal: string;
  points: number;
  detail: string;
};

export type ScoreResult = {
  level: Level;
  points: number;
  rulesetVersion: string;
  reasons: ScoreReason[];
};

function scoreConcentration(pct: number | null): ScoreReason | null {
  if (pct === null) return null;
  if (pct > 50) return { signal: "top10SupplyPct", points: 20, detail: `top 10 holders own ${pct.toFixed(1)}% of supply` };
  if (pct > 35) return { signal: "top10SupplyPct", points: 12, detail: `top 10 holders own ${pct.toFixed(1)}% of supply` };
  if (pct > 20) return { signal: "top10SupplyPct", points: 5, detail: `top 10 holders own ${pct.toFixed(1)}% of supply` };
  return { signal: "top10SupplyPct", points: 0, detail: `top 10 holders own ${pct.toFixed(1)}% of supply` };
}

function scoreDevHolding(pct: number | null): ScoreReason | null {
  if (pct === null) return null;
  if (pct > 30) return { signal: "devHoldingPct", points: 25, detail: `dev wallet holds ${pct.toFixed(1)}% of supply` };
  if (pct > 15) return { signal: "devHoldingPct", points: 15, detail: `dev wallet holds ${pct.toFixed(1)}% of supply` };
  if (pct > 5) return { signal: "devHoldingPct", points: 8, detail: `dev wallet holds ${pct.toFixed(1)}% of supply` };
  return { signal: "devHoldingPct", points: 0, detail: `dev wallet holds ${pct.toFixed(1)}% of supply` };
}

function scoreDeployerHistory(history: DeployerHistory): ScoreReason | null {
  if (!history) return null;
  const { launchesCount, finalStretchCount, migratedCount } = history;

  if (launchesCount <= 1) {
    return { signal: "deployerHistory", points: 0, detail: "first launch seen from this wallet" };
  }

  let points = 0;
  if (launchesCount >= 5) points += 10;
  if (launchesCount >= 3 && migratedCount === 0) points += 15;

  return {
    signal: "deployerHistory",
    points,
    detail: `deployer launched ${launchesCount} tokens, ${finalStretchCount} reached final stretch, ${migratedCount} migrated`,
  };
}

function scoreBundles(count: number | null): ScoreReason | null {
  if (count === null) return null;
  if (count >= 3) return { signal: "bundleCount", points: 18, detail: `${count} bundled buy groups detected` };
  if (count >= 1) return { signal: "bundleCount", points: 8, detail: `${count} bundled buy group detected` };
  return { signal: "bundleCount", points: 0, detail: "no bundled buys detected" };
}

function scoreFunderGroups(count: number | null): ScoreReason | null {
  if (count === null) return null;
  if (count >= 2) return { signal: "funderGroupCount", points: 20, detail: `${count} groups of wallets share a funder` };
  if (count >= 1) return { signal: "funderGroupCount", points: 10, detail: `${count} group of wallets shares a funder` };
  return { signal: "funderGroupCount", points: 0, detail: "no shared-funder wallet groups found" };
}

function levelFromPoints(points: number): Level {
  if (points >= 61) return "abyss";
  if (points >= 36) return "midnight";
  if (points >= 16) return "twilight";
  return "surface";
}

export function score(input: ScoreInput): ScoreResult {
  const reasons = [
    scoreConcentration(input.top10SupplyPct),
    scoreDevHolding(input.devHoldingPct),
    scoreDeployerHistory(input.deployerHistory),
    scoreBundles(input.bundleCount),
    scoreFunderGroups(input.funderGroupCount),
  ].filter((r): r is ScoreReason => r !== null);

  const points = reasons.reduce((sum, r) => sum + r.points, 0);

  return {
    level: levelFromPoints(points),
    points,
    rulesetVersion: RULESET_VERSION,
    reasons,
  };
}
