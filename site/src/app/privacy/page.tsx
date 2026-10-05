import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Privacy — Abyss Agent",
  description: "What abyssagent.pro collects about visitors, in plain terms.",
};

export default function PrivacyPage() {
  return (
    <PageShell>
        <section className="py-16">
          <div className="mx-auto max-w-2xl px-6">
            <p className="font-mono-tag mb-4 text-[11px] uppercase text-cyan">
              Privacy
            </p>
            <h1 className="text-3xl font-semibold text-ice sm:text-4xl">
              Short, because there isn&rsquo;t much to say yet.
            </h1>

            <div className="mt-10 space-y-8 text-[14px] leading-relaxed text-text-secondary">
              <div>
                <h2 className="text-base font-semibold text-ice">
                  No accounts, no wallets — for now
                </h2>
                <p className="mt-2">
                  abyssagent.pro doesn&rsquo;t currently ask you to sign up, log in,
                  or connect a wallet. There&rsquo;s nothing tied to your
                  identity to collect.
                </p>
              </div>

              <div>
                <h2 className="text-base font-semibold text-ice">
                  Analytics
                </h2>
                <p className="mt-2">
                  If usage analytics are added, they&rsquo;ll be a
                  privacy-respecting, cookie-free tool that reports
                  aggregate traffic only — no individual tracking, no
                  profiles, no data sold to anyone. This page will say so
                  before that happens, not after.
                </p>
              </div>

              <div>
                <h2 className="text-base font-semibold text-ice">
                  On-chain data
                </h2>
                <p className="mt-2">
                  The wallets and token data in Abyss Agent reports are public
                  on-chain information, not something collected from you.
                  Reading a report doesn&rsquo;t expose anything about the
                  person reading it.
                </p>
              </div>

              <div>
                <h2 className="text-base font-semibold text-ice">
                  When this changes
                </h2>
                <p className="mt-2">
                  Wallet login and holder benefits are planned for a later
                  phase (see the Roadmap). When that ships, this page gets
                  rewritten first, with specifics on what&rsquo;s stored and
                  why — not a generic template.
                </p>
              </div>
            </div>
          </div>
        </section>
    </PageShell>
  );
}
