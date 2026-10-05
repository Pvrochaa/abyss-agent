import type { Metadata } from "next";
import PageShell, { PageIntro } from "@/components/PageShell";
import AbyssBadge from "@/components/AbyssBadge";
import { LEVELS } from "@/lib/levels";

export const metadata: Metadata = {
  title: "Developers — Abyss Agent",
  description:
    "The planned Abyss Agent API, embeddable badge and on-chain oracle. Published early so builders can plan around it.",
};

const ENDPOINTS = [
  { method: "GET", path: "/v1/dive/{mint}", body: "Latest report for a token: stage, level, signals, report text." },
  { method: "GET", path: "/v1/dive/{mint}/history", body: "Every report for the token, with its +24h / +7d / +30d outcomes." },
  { method: "GET", path: "/v1/deployer/{wallet}", body: "Deployer reputation: launches, migrations, tokens that went to zero." },
  { method: "GET", path: "/v1/ledger", body: "Ledger entries, filterable by level, stage and date." },
];

const RESPONSE = `{
  "mint": "Ex4m…pLe1",
  "symbol": "EXAMPLE",
  "stage": "migrated",
  "level": "abyss",
  "ruleset": "v0.1",
  "reported_at": "2026-01-01T00:00:00Z",
  "signals": {
    "pool_depth_sol": 84,
    "dev_sold_after_migration_pct": 100,
    "top10_supply_pct": 44,
    "linked_wallet_volume_pct": 38
  },
  "deployer": {
    "wallet": "7xK…Q9",
    "launches": 9,
    "lost_most_value_within_1h": 7
  },
  "report": "After migration, the dev wallet sold its full position…",
  "report_url": "https://abyssagent.pro/dive/Ex4m…pLe1",
  "disclaimer": "Risk signals, not financial advice."
}`;

const BADGE_SNIPPET = `<a href="https://abyssagent.pro/dive/{mint}">
  <img src="https://abyssagent.pro/badge/{mint}.svg"
       alt="Abyss Agent risk level" height="28" />
</a>`;

const ORACLE_STRUCT = `// one account per mint, written by the agent's authority
pub struct RiskRecord {
    pub mint: Pubkey,
    pub level: u8,            // 0 surface · 1 twilight · 2 midnight · 3 abyss
    pub ruleset_version: u16,
    pub updated_slot: u64,
    pub report_hash: [u8; 32], // sha256 of the published report
}`;

const RULES = [
  "Show the level with its name and a link to the full report — never the color alone.",
  "Never label a token “safe,” “verified” or “approved.” The lightest level is Surface.",
  "Keep the disclaimer: risk signals, not financial advice.",
  "Don't present a level as a price call, in either direction.",
];

function CodeBlock({ title, tag, code }: { title: string; tag?: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-steel/50 bg-trench">
      <div className="flex items-center justify-between border-b border-steel/40 px-4 py-2.5">
        <span className="font-mono text-[12px] text-ice">{title}</span>
        {tag && (
          <span className="font-mono-tag rounded border border-gold/40 px-1.5 py-0.5 text-[9px] uppercase text-gold">
            {tag}
          </span>
        )}
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-relaxed text-skylight/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-steel/30 py-16">
      <p className="font-mono-tag text-[11px] uppercase text-text-muted">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function DevelopersPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-6 pb-10 pt-6">
        <PageIntro eyebrow="Developer preview" title="Plug the score into what you build.">
          <p>
            Nothing on this page is live yet. It&rsquo;s the planned shape,
            published early so builders can plan around it — and so we can be
            held to it.
          </p>
        </PageIntro>

        <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2">
          {[
            ["#api", "API"],
            ["#badge", "Badge"],
            ["#oracle", "On-chain oracle"],
            ["#teams", "Teams"],
            ["#rules", "Display rules"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="font-mono-tag rounded-full border border-steel/50 px-3 py-1.5 text-[10px] uppercase text-text-secondary transition-colors hover:border-cyan hover:text-cyan"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-12">
          <Section id="api" eyebrow="Phase 3" title="Public API">
            <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
              Read-only JSON over HTTPS. Free tier for individuals, paid volume
              for bots and dashboards. Every response carries the ruleset version
              it was scored under.
            </p>
            <ul className="mt-8 divide-y divide-steel/30 rounded-lg border border-steel/30">
              {ENDPOINTS.map((e) => (
                <li key={e.path} className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-6">
                  <span className="font-mono shrink-0 text-[13px] text-ice sm:w-72">
                    <span className="text-cyan">{e.method}</span> {e.path}
                  </span>
                  <span className="text-[13px] text-text-secondary">{e.body}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <CodeBlock title="GET /v1/dive/{mint} → 200" tag="Planned schema" code={RESPONSE} />
            </div>
          </Section>

          <Section id="badge" eyebrow="Phase 3" title="Embeddable badge">
            <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
              A plain image link, like a build-status badge. It updates when a new
              report lands and always points back to the full dive, so the context
              travels with the color.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {LEVELS.map((l) => (
                <AbyssBadge key={l.id} level={l.id} />
              ))}
            </div>
            <div className="mt-6">
              <CodeBlock title="embed.html" tag="Planned" code={BADGE_SNIPPET} />
            </div>
          </Section>

          <Section id="oracle" eyebrow="Phase 4" title="On-chain oracle">
            <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
              Levels written to a Solana program, so trading bots and contracts can
              read them without trusting this website. Each record carries a hash
              of the published report, so anyone can check the on-chain level
              matches what the site says.
            </p>
            <div className="mt-6">
              <CodeBlock title="risk_record.rs" tag="Draft" code={ORACLE_STRUCT} />
            </div>
          </Section>

          <Section id="teams" eyebrow="Phase 4" title="Screening for teams">
            <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
              Bulk screening, webhooks on level changes, and deployer watchlists —
              for exchanges, funds and compliance desks that need to triage new
              tokens automatically. Not taking signups yet; it opens once the
              Ledger has a track record worth licensing.
            </p>
          </Section>

          <Section id="rules" eyebrow="For anyone integrating" title="Display rules">
            <ul className="grid gap-3 sm:grid-cols-2">
              {RULES.map((r) => (
                <li
                  key={r}
                  className="flex gap-3 rounded-lg border border-steel/30 bg-panel/50 p-4 text-[14px] leading-relaxed text-text-secondary"
                >
                  <span className="text-cyan">—</span>
                  {r}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </PageShell>
  );
}
