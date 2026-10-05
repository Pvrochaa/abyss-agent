import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Ledger, { type LedgerEntry } from "@/components/Ledger";
import { getRecentDives, getLedgerStats } from "@/lib/db";

export const metadata: Metadata = {
  title: "Ledger — Abyss Agent",
  description: "Every report Abyss Agent has published, checked against what actually happened.",
};

export const revalidate = 30;

export default async function LedgerPage() {
  const [dives, stats] = await Promise.all([getRecentDives(50), getLedgerStats()]);

  const entries: LedgerEntry[] = dives.map((d) => ({
    mint: d.mint,
    symbol: d.symbol,
    stage: d.stage,
    level: d.level,
    top10SupplyPct: d.top10SupplyPct,
    reportedAt: d.createdAt,
    outcome24h: null,
    outcome7d: null,
    outcome30d: null,
    result: "pending",
  }));

  return (
    <PageShell>
      <Ledger entries={entries} stats={stats} />
    </PageShell>
  );
}
