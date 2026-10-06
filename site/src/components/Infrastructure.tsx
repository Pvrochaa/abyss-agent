import Link from "next/link";
import DepthTag from "./DepthTag";
import Reveal from "./Reveal";
import AbyssBadge from "./AbyssBadge";

const PRODUCTS = [
  {
    phase: "Phase 3",
    title: "Public API",
    body: "Pull any dive as JSON. Made for the trading bots and dashboards people already run.",
  },
  {
    phase: "Phase 3",
    title: "Embeddable badge",
    body: "One line of HTML puts a live risk badge on any page, linking back to the full report.",
    badge: true,
  },
  {
    phase: "Phase 4",
    title: "On-chain oracle",
    body: "Levels published to a Solana program, so bots and contracts can read them without trusting this website.",
  },
  {
    phase: "Phase 4",
    title: "Screening for teams",
    body: "Bulk triage of new tokens for exchanges, funds and compliance desks.",
  },
];

const SAMPLE_JSON = `{
  "mint": "Ex4m…pLe1",
  "stage": "migrated",
  "level": "abyss",
  "ruleset": "v0.1",
  "signals": {
    "dev_sold_after_migration_pct": 100,
    "top10_supply_pct": 44,
    "linked_wallet_volume_pct": 38
  },
  "report_url": "https://abyssagent.pro/dive/Ex4m…pLe1",
  "disclaimer": "Risk signals, not financial advice."
}`;

export default function Infrastructure() {
  return (
    <section id="infra" className="border-b border-steel/30 bg-panel-raised/25 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={3700} label="Infrastructure" />
          <h2 className="max-w-2xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            Built to be infrastructure, not just a website.
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-text-secondary">
            The score should live wherever people trade — inside bots,
            aggregators and contracts. Everything here is planned, in order, and
            none of it ships before the Ledger has a real track record.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Reveal className="grid gap-4 sm:grid-cols-2">
            {PRODUCTS.map((p) => (
              <div
                key={p.title}
                className="flex flex-col rounded-lg border border-steel/40 bg-panel/60 p-5 transition-colors duration-200 hover:border-cyan/40"
              >
                <span className="font-mono-tag text-[10px] uppercase text-text-muted">{p.phase}</span>
                <h3 className="mt-2 text-[15px] font-semibold">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{p.body}</p>
                {p.badge && (
                  <div className="mt-4 overflow-x-auto">
                    <AbyssBadge level="twilight" />
                  </div>
                )}
              </div>
            ))}
          </Reveal>

          <Reveal>
            <div className="h-full overflow-hidden rounded-lg border border-steel/50 bg-trench">
              <div className="flex items-center justify-between border-b border-steel/40 px-4 py-2.5">
                <span className="font-mono text-[12px] text-ice">
                  <span className="text-cyan">GET</span> /v1/dive/{"{mint}"}
                </span>
                <span className="font-mono-tag rounded border border-gold/40 px-1.5 py-0.5 text-[9px] uppercase text-gold">
                  Planned schema
                </span>
              </div>
              <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-relaxed text-skylight/90">
                <code>{SAMPLE_JSON}</code>
              </pre>
            </div>
          </Reveal>
        </div>

        <div className="mt-8">
          <Link
            href="/developers"
            className="font-mono-tag text-[12px] uppercase text-skylight transition-colors hover:text-cyan"
          >
            Developer preview →
          </Link>
        </div>
      </div>
    </section>
  );
}
