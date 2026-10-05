import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { PageIntro } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About — Abyss Agent",
  description: "Who builds Abyss Agent, what it's for, and the line between what it does and doesn't do.",
};

const IS = [
  "A risk-signal analysis tool",
  "Verifiable data — holders, dev wallet, liquidity",
  "A public record of hits and misses",
  "A token that funds the project",
];

const IS_NOT = [
  "A buy or sell signal",
  "An opinion or accusation without proof",
  "A promise to always be right",
  "An investment with a promised return",
];

const linkClass = "text-skylight underline underline-offset-2 transition-colors hover:text-cyan";

export default function AboutPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-6 pb-10 pt-6">
        <PageIntro eyebrow="About" title="Built by one person, pointed at a problem." />

        <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-text-secondary">
          <p>
            Memecoins have no rating layer. No independent party checks a token
            the way a credit agency checks a bond, and keeps score of whether it
            was right. Abyss Agent is an attempt to become that reference for
            pump.fun — earned with a public track record, not claimed.
          </p>
          <p>
            It&rsquo;s built and operated independently, pseudonymously — the same
            way most of pump.fun itself runs. What matters isn&rsquo;t who&rsquo;s
            behind the wallet; it&rsquo;s whether the claims hold up. That&rsquo;s
            what the{" "}
            <Link href="/ledger" className={linkClass}>
              Ledger
            </Link>{" "}
            is for: every report is checked against what actually happened, in the
            open, hits and misses both.
          </p>
          <p>
            Before $ABYSS launches, the dev position — what&rsquo;s held and what
            happens to it — gets declared publicly. See the{" "}
            <Link href="/vault" className={linkClass}>
              Vault
            </Link>
            .
          </p>
        </div>

        <div className="mt-14 grid gap-8 rounded-xl border border-steel/30 bg-panel/40 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="font-mono-tag text-[11px] uppercase text-cyan">Is</h2>
            <ul className="mt-4 space-y-3">
              {IS.map((item) => (
                <li key={item} className="flex gap-2 text-[14px] text-text-secondary">
                  <span className="text-cyan">—</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono-tag text-[11px] uppercase text-gold">Is not</h2>
            <ul className="mt-4 space-y-3">
              {IS_NOT.map((item) => (
                <li key={item} className="flex gap-2 text-[14px] text-text-secondary">
                  <span className="text-gold">—</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 text-[13px] text-text-muted">
          The full list of hard limits — what Abyss Agent will never do, no
          matter what — is on the homepage under{" "}
          <Link href="/#limits" className={linkClass}>
            Limits
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
