import type { Metadata } from "next";
import PageShell, { PageIntro } from "@/components/PageShell";
import { LEVELS } from "@/lib/levels";

export const metadata: Metadata = {
  title: "Methodology — Abyss Agent",
  description: "How Abyss Agent scores a token, what it looks at, and what each level means.",
};

const SIGNALS = {
  "Final stretch": [
    "Bonding curve progress",
    "Holder concentration",
    "Dev wallet position",
    "Sniper and bundle wallets",
    "Wallets linked to each other",
    "Deployer history",
    "Age of the site and socials",
  ],
  Migrated: [
    "Pool depth on PumpSwap",
    "Whether the dev or top holders sold after migration",
    "Change in holder concentration since the final stretch",
    "Whether trading activity looks real or circular",
  ],
};

const MODEL_STEPS = [
  {
    title: "Now — rules",
    body: "Deterministic, versioned rules produce the level. Anyone can read them and re-run them.",
  },
  {
    title: "Next — dataset",
    body: "Every Ledger entry becomes a labeled row: the signals at the time of the dive, and what really happened after.",
  },
  {
    title: "Later — classifier",
    body: "A model trained on that dataset, published with its own version number and backtest. It adds evidence; the rules stay as the auditable baseline.",
  },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-steel/30 py-12">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function MethodologyPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-6 pb-10 pt-6">
        <PageIntro eyebrow="Methodology" title="The score decides the level. The model only writes it up.">
          <p>
            A level is produced by deterministic, versioned rules — not by a
            language model. The model&rsquo;s only job is turning an
            already-decided score into a short, factual report. This page is the
            open record of what the rules look at and how they change.
          </p>
        </PageIntro>

        <div className="mt-14">
          <Block title="What gets looked at">
            <div className="grid gap-8 sm:grid-cols-2">
              {Object.entries(SIGNALS).map(([stage, items]) => (
                <div key={stage}>
                  <h3 className="font-mono-tag text-[11px] uppercase text-skylight">{stage}</h3>
                  <ul className="mt-3 space-y-2">
                    {items.map((item) => (
                      <li key={item} className="flex gap-2 text-[14px] text-text-secondary">
                        <span className="text-cyan">—</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Block>

          <Block title="The four levels">
            <div className="grid gap-4 sm:grid-cols-2">
              {LEVELS.map((level) => (
                <div
                  key={level.id}
                  className="rounded-lg p-5 transition-transform duration-200 ease-out hover:-translate-y-1.5"
                  style={{
                    background: level.color,
                    color: level.text,
                    boxShadow: level.ring ? "inset 0 0 0 1px #fffbea" : undefined,
                  }}
                >
                  <h3 className="font-display text-lg font-semibold" style={{ color: level.text }}>
                    {level.name}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed opacity-90">{level.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-text-muted">
              No red in the palette, and no &ldquo;safe&rdquo; level. Abyss Agent
              reports signals, not verdicts.
            </p>
          </Block>

          <Block title="From rules to a trained model">
            <ol className="grid gap-4 sm:grid-cols-3">
              {MODEL_STEPS.map((s, i) => (
                <li key={s.title} className="rounded-lg border border-steel/30 bg-panel/50 p-5">
                  <span className="font-mono text-xs text-cyan">0{i + 1}</span>
                  <h3 className="mt-2 text-[15px] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{s.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[13px] text-text-muted">
              Either way, a language model never picks the level.
            </p>
          </Block>

          <Block title="Sample bias, stated up front">
            <p className="text-[14px] leading-relaxed text-text-secondary">
              Abyss Agent only dives on tokens that reach the final stretch or
              migrate — under 2% of pump.fun launches. Every number in the Ledger
              and every backtest describes that slice, not pump.fun as a whole.
              A hit rate here is not a rug rate for the platform.
            </p>
          </Block>

          <Block title="Changelog">
            <div className="overflow-hidden rounded-lg border border-steel/30">
              <div className="flex items-center justify-between border-b border-steel/30 bg-panel px-4 py-3">
                <span className="font-mono text-sm text-ice">v0.1 — draft</span>
                <span className="font-mono-tag text-[10px] uppercase text-text-muted">not published</span>
              </div>
              <p className="px-4 py-4 text-[13px] leading-relaxed text-text-secondary">
                The exact weight of each signal hasn&rsquo;t been finalized yet.
                Once a ruleset ships, it lands here with a version number — and
                every report stays readable against the ruleset it was scored
                under, even after the rules move on.
              </p>
            </div>
          </Block>
        </div>
      </div>
    </PageShell>
  );
}
