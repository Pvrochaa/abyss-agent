import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import SampleReport from "@/components/SampleReport";
import { getDivesForMint } from "@/lib/db";
import { LEVEL_BY_ID, levelChipStyle } from "@/lib/levels";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ address: string }>;
}): Promise<Metadata> {
  const { address } = await params;
  return {
    title: `${address} — Abyss Agent`,
    description: `Dive report for ${address}.`,
  };
}

export const revalidate = 30;

// Scoring internals — useful in the database, noise on a public report page.
const INTERNAL_SIGNAL_KEYS = new Set(["scoreReasons", "reportSource"]);

const SIGNAL_LABELS: Record<string, string> = {
  curveProgress: "Curve progress",
  devHoldingPct: "Dev holding",
  deployerHistory: "Deployer history",
  earlyBuyers: "Early buyers found",
  bundles: "Bundles detected",
  funderGroups: "Shared-funder groups",
  pool: "Migration pool",
};

function isDeployerHistory(v: unknown): v is { launchesCount: number; finalStretchCount: number; migratedCount: number } {
  return typeof v === "object" && v !== null && "launchesCount" in v;
}

function formatSignalValue(key: string, value: unknown): string {
  if (value === null || value === undefined) return "—";

  // Stored 0–1; a bare "0.93" next to "Curve progress" reads as 0.93%.
  if (key === "curveProgress" && typeof value === "number") {
    return `${(value * 100).toFixed(1)}%`;
  }
  if (key === "devHoldingPct" && typeof value === "number") {
    return `${value.toFixed(1)}%`;
  }
  if (isDeployerHistory(value)) {
    return `${value.launchesCount} launched · ${value.finalStretchCount} final stretch · ${value.migratedCount} migrated`;
  }

  if (typeof value === "number") return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (Array.isArray(value)) return String(value.length);
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default async function DivePage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const dives = await getDivesForMint(address);

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-6 pb-10 pt-6">
        <p className="font-mono-tag mb-4 text-[12px] uppercase text-cyan">Dive report</p>
        <p className="break-all font-mono text-xl text-ice sm:text-2xl">{address}</p>

        {dives.length === 0 ? (
          <div className="mt-8 rounded-lg border border-steel/40 bg-panel/70 p-6">
            <p className="text-[15px] leading-relaxed text-text-secondary">
              No report has been published for this address yet. Abyss Agent only
              dives on a token twice in its life — when it enters the final stretch
              of the bonding curve, and again if it migrates to PumpSwap. If this
              token reaches either moment, the report appears here automatically,
              at this same link.
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-steel/30 pt-6 sm:grid-cols-4">
              {["Stage", "Level", "Ruleset", "Generated"].map((label) => (
                <div key={label}>
                  <dt className="font-mono-tag text-[10px] uppercase text-text-muted">{label}</dt>
                  <dd className="mt-1 font-mono text-sm text-text-muted">—</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {dives.map((dive) => (
              <div key={dive.stage} className="rounded-lg border border-steel/40 bg-panel/70 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-ice">
                    {dive.stage === "final_stretch" ? "Final stretch" : "Migrated"}
                  </h2>
                  {dive.level ? (
                    <span
                      className="font-display rounded px-3 py-1 text-[13px] font-semibold uppercase tracking-wide"
                      style={levelChipStyle(LEVEL_BY_ID[dive.level])}
                    >
                      {LEVEL_BY_ID[dive.level].name}
                    </span>
                  ) : (
                    <span className="font-mono-tag rounded-sm border border-steel/50 px-1.5 py-0.5 text-[10px] uppercase text-text-muted">
                      Scoring pending
                    </span>
                  )}
                </div>

                {dive.report && (
                  <blockquote className="mt-5 border-l-2 border-cyan/60 pl-4 text-[15px] leading-relaxed text-text-secondary">
                    {dive.report}
                  </blockquote>
                )}

                <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="font-mono-tag text-[10px] uppercase text-text-muted">
                      Top 10 holders
                    </dt>
                    <dd className="mt-1 font-mono text-sm text-ice">
                      {dive.top10SupplyPct !== null ? `${dive.top10SupplyPct.toFixed(1)}%` : "—"}
                    </dd>
                  </div>
                  {Object.entries(dive.signals ?? {})
                    .filter(([key]) => !INTERNAL_SIGNAL_KEYS.has(key))
                    .map(([key, value]) => (
                      <div key={key}>
                        <dt className="font-mono-tag text-[10px] uppercase text-text-muted">
                          {SIGNAL_LABELS[key] ?? key}
                        </dt>
                        <dd className="mt-1 font-mono text-sm text-ice">{formatSignalValue(key, value)}</dd>
                      </div>
                    ))}
                </dl>

                <p className="mt-5 text-[12px] text-text-muted">
                  Logged {new Date(dive.createdAt).toLocaleString("en-US")}
                  {dive.rulesetVersion ? ` · scored under ruleset ${dive.rulesetVersion}` : ""}
                </p>
              </div>
            ))}
            <p className="text-[13px] text-text-muted">
              Levels come from deterministic rules, not from the model that
              writes the summary. Outcome tracking at +24h, +7d and +30d
              isn&rsquo;t live yet, so nothing here has been graded against what
              actually happened.
            </p>
          </div>
        )}

        <h2 className="mt-16 text-xl font-semibold">What this page will show</h2>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-text-secondary">
          The format, on a made-up token. Every published report also lands in the{" "}
          <Link
            href="/ledger"
            className="text-skylight underline underline-offset-2 transition-colors hover:text-cyan"
          >
            Ledger
          </Link>
          , graded at +24h, +7d and +30d.
        </p>
        <div className="mt-6">
          <SampleReport />
        </div>
      </div>
    </PageShell>
  );
}
