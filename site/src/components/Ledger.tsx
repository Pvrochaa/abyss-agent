"use client";

import { useMemo, useState } from "react";
import { LEVELS, LEVEL_BY_ID, levelChipStyle, type LevelId } from "@/lib/levels";

export type LedgerEntry = {
  mint: string;
  symbol: string | null;
  stage: "final_stretch" | "migrated";
  level: LevelId | null;
  top10SupplyPct: number | null;
  reportedAt: string;
  outcome24h: string | null;
  outcome7d: string | null;
  outcome30d: string | null;
  result: "hit" | "miss" | "pending";
};

export type LedgerStats = {
  totalDives: number;
  totalTokens: number;
  totalDeployers: number;
};

const STAGE_FILTERS = [
  { id: "all", label: "All stages" },
  { id: "final_stretch", label: "Final stretch" },
  { id: "migrated", label: "Migrated" },
] as const;

const COLUMNS = ["Token", "Stage", "Level", "+24h", "+7d", "+30d", "Result"];

function Chip({
  active,
  onClick,
  children,
  style,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={active ? style : undefined}
      className={`font-mono-tag rounded-full border px-3 py-1.5 text-[10px] uppercase transition-colors ${
        active
          ? style
            ? "border-transparent"
            : "border-cyan bg-cyan/10 text-cyan"
          : "border-steel/50 text-text-secondary hover:border-skylight hover:text-ice"
      }`}
    >
      {children}
    </button>
  );
}

function LevelChip({ level }: { level: LevelId | null }) {
  if (!level) {
    return (
      <span className="font-mono-tag rounded-sm border border-steel/50 px-1.5 py-0.5 text-[10px] uppercase text-text-muted">
        Scoring pending
      </span>
    );
  }
  return (
    <span
      className="font-mono-tag rounded-sm px-1.5 py-0.5 text-[10px] uppercase"
      style={levelChipStyle(LEVEL_BY_ID[level])}
    >
      {LEVEL_BY_ID[level].name}
    </span>
  );
}

export default function Ledger({
  entries,
  stats,
}: {
  entries: LedgerEntry[];
  stats: LedgerStats;
}) {
  const [level, setLevel] = useState<LevelId | "all">("all");
  const [stage, setStage] = useState<(typeof STAGE_FILTERS)[number]["id"]>("all");

  const rows = useMemo(
    () =>
      entries.filter(
        (e) => (level === "all" || e.level === level) && (stage === "all" || e.stage === stage)
      ),
    [entries, level, stage]
  );

  const followedUp = entries.filter((e) => e.result !== "pending");
  const hits = followedUp.filter((e) => e.result === "hit").length;

  const tiles = [
    { label: "Dives logged", value: stats.totalDives ? String(stats.totalDives) : "—" },
    { label: "Tokens tracked", value: stats.totalTokens ? String(stats.totalTokens) : "—" },
    { label: "Deployers seen", value: stats.totalDeployers ? String(stats.totalDeployers) : "—" },
    {
      label: "Hit rate",
      value: followedUp.length ? `${Math.round((hits / followedUp.length) * 100)}%` : "—",
    },
  ];

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <p className="font-mono-tag mb-4 text-[12px] uppercase text-cyan">Ledger</p>
        <h1 className="text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
          Every call, kept. Misses included.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-text-secondary">
          Each report gets checked against reality at 24 hours, 7 days and 30
          days. Hits and misses are shown at the same size — that&rsquo;s the
          whole point of keeping one.
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-steel/30 bg-steel/20 md:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="bg-deep px-5 py-5">
              <dt className="font-mono-tag text-[10px] uppercase text-text-muted">{t.label}</dt>
              <dd className="mt-2 font-mono text-2xl text-ice">{t.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-wrap items-center gap-2">
          <Chip active={level === "all"} onClick={() => setLevel("all")}>
            All levels
          </Chip>
          {LEVELS.map((l) => (
            <Chip
              key={l.id}
              active={level === l.id}
              onClick={() => setLevel(l.id)}
              style={levelChipStyle(l)}
            >
              {l.name}
            </Chip>
          ))}
          <span className="mx-2 hidden h-5 w-px bg-steel/50 sm:inline-block" />
          {STAGE_FILTERS.map((s) => (
            <Chip key={s.id} active={stage === s.id} onClick={() => setStage(s.id)}>
              {s.label}
            </Chip>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto rounded-lg border border-steel/30">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-steel/30 bg-panel">
                {COLUMNS.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="font-mono-tag px-4 py-3 text-[10px] font-normal uppercase text-text-muted"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="px-4 py-14 text-center">
                    <p className="text-[14px] text-text-secondary">
                      {entries.length === 0
                        ? "No dives logged yet."
                        : "No dives match these filters."}
                    </p>
                    {entries.length === 0 && (
                      <p className="mt-1 text-[13px] text-text-muted">
                        The first report lands here the moment the agent publishes one.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                rows.map((e) => (
                  <tr key={`${e.mint}-${e.stage}`} className="border-b border-steel/20 last:border-0">
                    <td className="px-4 py-3">
                      <a
                        href={`/dive/${e.mint}`}
                        className="font-mono text-ice underline-offset-2 hover:text-cyan hover:underline"
                      >
                        {e.symbol ? `$${e.symbol}` : `${e.mint.slice(0, 4)}…${e.mint.slice(-4)}`}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {e.stage === "final_stretch" ? "Final stretch" : "Migrated"}
                    </td>
                    <td className="px-4 py-3">
                      <LevelChip level={e.level} />
                    </td>
                    <td className="px-4 py-3 font-mono text-text-secondary">{e.outcome24h ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-text-secondary">{e.outcome7d ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-text-secondary">{e.outcome30d ?? "—"}</td>
                    <td className="px-4 py-3 font-mono uppercase text-ice">{e.result}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-16">
          <h2 className="text-xl font-semibold">Backtest by level</h2>
          <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-text-secondary">
            Retrospective numbers on what happened to tokens at each level. A
            record of the past, never a prediction. Fills in automatically once
            there are 30 days of data.
          </p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-steel/30">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-steel/30 bg-panel">
                  {["Level", "Reports", "Median liquidity, +24h", "Lost most value within 7d"].map(
                    (h) => (
                      <th
                        key={h}
                        scope="col"
                        className="font-mono-tag px-4 py-3 text-[10px] font-normal uppercase text-text-muted"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((l) => (
                  <tr key={l.id} className="border-b border-steel/20 last:border-0">
                    <td className="px-4 py-3">
                      <span
                        className="font-mono-tag rounded-sm px-1.5 py-0.5 text-[10px] uppercase"
                        style={levelChipStyle(l)}
                      >
                        {l.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-text-muted">—</td>
                    <td className="px-4 py-3 font-mono text-text-muted">—</td>
                    <td className="px-4 py-3 font-mono text-text-muted">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-8 max-w-xl text-[13px] text-text-muted">
          The Ledger only covers tokens that reached the final stretch or
          migrated — it&rsquo;s not a general rug rate for pump.fun, just a
          record of what Abyss Agent actually looked at.
        </p>
      </div>
    </section>
  );
}
