"use client";

import { useRef, useState } from "react";
import { LEVEL_BY_ID, levelChipStyle, type LevelId } from "@/lib/levels";

type Status = "ok" | "watch" | "flag";

type Stage = {
  id: "final" | "migrated";
  label: string;
  depth: string;
  level: LevelId;
  signals: { label: string; value: string; status: Status }[];
  report: string;
};

const STAGES: Stage[] = [
  {
    id: "final",
    label: "Final stretch",
    depth: "1,500m",
    level: "midnight",
    signals: [
      { label: "Curve progress", value: "91% · 77.4 SOL", status: "ok" },
      { label: "Top 10 holders", value: "31% of supply", status: "watch" },
      { label: "Dev wallet", value: "6.2% of supply", status: "ok" },
      { label: "Bundled launch buys", value: "4 wallets · 9% of supply", status: "watch" },
      { label: "Wallets sharing one funder", value: "7 wallets · 14% combined", status: "flag" },
      { label: "Deployer history", value: "9 launches · 7 lost most value < 1h", status: "flag" },
      { label: "Socials", value: "X account 3 days old", status: "watch" },
    ],
    report:
      "The dev wallet holds 6.2% of supply. Seven wallets funded from the same source hold 14% combined, and four wallets bought in the launch bundle. This deployer launched 9 tokens before this one; 7 lost most of their value within an hour. The X account is 3 days old.",
  },
  {
    id: "migrated",
    label: "Migrated",
    depth: "3,700m",
    level: "abyss",
    signals: [
      { label: "PumpSwap pool depth", value: "84 SOL", status: "ok" },
      { label: "Dev after migration", value: "Sold 100% of position in 6 min", status: "flag" },
      { label: "Top 10 holders", value: "31% → 44% of supply", status: "flag" },
      { label: "Volume between linked wallets", value: "38% of trades", status: "flag" },
      { label: "Wallets sharing one funder", value: "Still holding 12%", status: "watch" },
    ],
    report:
      "After migration, the dev wallet sold its full position within 6 minutes. Top-10 concentration rose from 31% to 44% of supply. 38% of trading volume ran between wallets linked to the same funder. Pool depth on PumpSwap is 84 SOL.",
  },
];

const STATUS_STYLE: Record<Status, { label: string; dot: string }> = {
  ok: { label: "In range", dot: "bg-cyan" },
  watch: { label: "Watch", dot: "bg-gold" },
  flag: { label: "Flag", dot: "bg-void ring-1 ring-cream" },
};

const TIMELINE = [
  { key: "final", label: "Final stretch", level: "midnight" as LevelId },
  { key: "migrated", label: "Migrated", level: "abyss" as LevelId },
  { key: "24h", label: "+24h" },
  { key: "7d", label: "+7d" },
  { key: "30d", label: "+30d" },
];

export default function SampleReport() {
  const [active, setActive] = useState<Stage["id"]>("final");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = STAGES.find((s) => s.id === active)!;
  const level = LEVEL_BY_ID[stage.level];
  const flagged = stage.signals.filter((s) => s.status === "flag").length;

  function onTabKey(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + STAGES.length) % STAGES.length;
    setActive(STAGES[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-steel/50 bg-panel/85 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8),0_0_60px_-30px_rgba(12,247,247,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-steel/40 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-mono flex h-9 w-9 items-center justify-center rounded-full border border-steel/70 bg-deep text-[11px] text-skylight">
            EX
          </span>
          <div>
            <p className="text-sm font-semibold text-ice">$EXAMPLE</p>
            <p className="font-mono text-[11px] text-text-muted">Ex4m…pLe1 · abyssagent.pro/dive/…</p>
          </div>
        </div>
        <span className="font-mono-tag rounded border border-gold/50 px-2 py-1 text-[10px] uppercase text-gold">
          Sample · illustrative data
        </span>
      </div>

      <div role="tablist" aria-label="Report stage" className="flex border-b border-steel/40">
        {STAGES.map((s, i) => {
          const selected = s.id === active;
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={selected}
              aria-controls={`panel-${s.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(s.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`relative flex-1 px-5 py-3.5 text-left transition-colors sm:px-6 ${
                selected ? "bg-deep/60 text-ice" : "text-text-muted hover:text-text-secondary"
              }`}
            >
              <span className="block text-[13px] font-medium">{s.label}</span>
              <span className="font-mono-tag block text-[10px] uppercase opacity-70">
                depth {s.depth}
              </span>
              {selected && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-cyan" />}
            </button>
          );
        })}
      </div>

      <div
        key={stage.id}
        role="tabpanel"
        id={`panel-${stage.id}`}
        aria-labelledby={`tab-${stage.id}`}
        className="animate-fade-up px-5 py-6 sm:px-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="font-display rounded px-3 py-1.5 text-sm font-semibold uppercase tracking-wide"
            style={levelChipStyle(level)}
          >
            {level.name}
          </span>
          <span className="font-mono text-[12px] text-text-muted">
            {stage.signals.length} signals checked · {flagged} flagged · ruleset v0.1 (draft)
          </span>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[1.15fr_1fr]">
          <ul className="divide-y divide-steel/30 rounded-lg border border-steel/30 bg-deep/40">
            {stage.signals.map((signal) => (
              <li key={signal.label} className="flex items-start gap-3 px-4 py-3">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${STATUS_STYLE[signal.status].dot}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-text-secondary">{signal.label}</p>
                  <p className="font-mono text-[13px] text-ice">{signal.value}</p>
                </div>
                <span className="sr-only">{STATUS_STYLE[signal.status].label}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col">
            <p className="font-mono-tag text-[10px] uppercase text-text-muted">Report</p>
            <blockquote className="mt-3 border-l-2 border-cyan/60 pl-4 text-[14px] leading-relaxed text-text-secondary">
              {stage.report}
            </blockquote>
            <p className="mt-4 text-[12px] leading-relaxed text-text-muted">
              Written by the model from the score above. The model didn&rsquo;t
              pick the level — the rules did.
            </p>
            <div className="mt-auto flex flex-wrap gap-4 pt-6 text-[11px] text-text-muted">
              {(Object.keys(STATUS_STYLE) as Status[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[s].dot}`} />
                  {STATUS_STYLE[s].label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-steel/40 px-5 py-5 sm:px-6">
        <p className="font-mono-tag text-[10px] uppercase text-text-muted">
          Ledger trail — how the risk moved
        </p>
        <ol className="mt-4 grid grid-cols-5 gap-2">
          {TIMELINE.map((step) => {
            const isCurrent = step.key === active;
            const stepLevel = step.level ? LEVEL_BY_ID[step.level] : null;
            return (
              <li key={step.key} className="relative">
                <div
                  className={`h-1.5 rounded-full transition-opacity ${
                    stepLevel ? "" : "bg-steel/40"
                  } ${isCurrent ? "opacity-100" : stepLevel ? "opacity-60" : ""}`}
                  style={
                    stepLevel
                      ? {
                          background: stepLevel.color,
                          boxShadow: stepLevel.ring ? "inset 0 0 0 1px #fffbea" : undefined,
                        }
                      : undefined
                  }
                />
                <p className={`mt-2 text-[11px] ${isCurrent ? "text-ice" : "text-text-muted"}`}>
                  {step.label}
                </p>
                <p className="font-mono text-[10px] text-text-muted">
                  {stepLevel ? stepLevel.name : "pending"}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
