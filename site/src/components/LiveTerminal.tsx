"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

const SCRIPT = [
  "connecting to pump.fun bonding curve feed...",
  "watching the final stretch.",
  "7xK2...mQ9p crossed into final stretch — depth 1,400m",
  "pulling holders, dev wallet, bundle map...",
  "scoring against ruleset v0.1 (deterministic, versioned)",
  "level: TWILIGHT — concentration above baseline",
  "report drafted. no verdict, just the signals.",
  "4vL8...rT3n migrated to PumpSwap — depth 3,700m",
  "checking if the dev wallet sold into the migration...",
  "logging to the ledger. follow-up set for +24h.",
];

const MAX_HISTORY = 30;
const LINE_INTERVAL_MS = 4200;

export default function LiveTerminal() {
  const reduced = useReducedMotion();
  const [animatedLines, setLines] = useState<string[]>([]);
  const lines = reduced ? SCRIPT.slice(0, 6) : animatedLines;
  const indexRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  useEffect(() => {
    if (reduced) return;

    const interval = setInterval(() => {
      setLines((prev) => {
        const next = SCRIPT[indexRef.current % SCRIPT.length];
        indexRef.current += 1;
        const updated = [...prev, next];
        return updated.length > MAX_HISTORY
          ? updated.slice(updated.length - MAX_HISTORY)
          : updated;
      });
    }, LINE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [reduced]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [animatedLines]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 24;
  }

  return (
    <div className="w-full rounded-lg border border-steel/50 bg-trench/80 shadow-[0_0_40px_-12px_rgba(12,247,247,0.25)]">
      <div className="flex items-center gap-2 border-b border-steel/40 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-steel/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-steel/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-steel/70" />
        <span className="font-mono-tag ml-2 text-[10px] uppercase text-text-muted">
          abyss-agent — read only
        </span>
        <span
          title="Scripted preview. Scroll inside to read back."
          className="font-mono-tag ml-auto rounded border border-gold/40 px-1.5 py-0.5 text-[9px] uppercase text-gold"
        >
          Simulated preview
        </span>
      </div>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-[260px] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.9] sm:h-[280px] sm:text-[13.5px]"
      >
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2 text-skylight/90">
            <span className="shrink-0 text-cyan">{">"}</span>
            <span>{line}</span>
          </div>
        ))}
        <div className="flex gap-2 text-skylight/90">
          <span className="text-cyan">{">"}</span>
          <span className="inline-block h-[14px] w-[7px] animate-pulse bg-cyan/80 align-middle" />
        </div>
      </div>
    </div>
  );
}
