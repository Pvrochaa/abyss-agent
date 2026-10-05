export default function Vault() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-6">
        <p className="font-mono-tag mb-4 text-[12px] uppercase text-cyan">Vault</p>
        <h1 className="text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
          $ABYSS is fuel, not the product.
        </h1>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
          The agent is built to run cheap and keep running even if the token
          never takes off. Long term, the business is B2B — API volume,
          licensing, screening for teams — not the token. Fees cover RPC, model
          calls and hosting, with a public receipt here.
        </p>

        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <ul className="space-y-5">
            <li className="border-l-2 border-cyan/50 pl-4">
              <p className="text-sm font-medium text-ice">
                Holder benefits, not promises
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                More scans per day, earlier access to high-level reports.
                No promised return, no revenue share.
              </p>
            </li>
            <li className="border-l-2 border-cyan/50 pl-4">
              <p className="text-sm font-medium text-ice">
                Dev position, declared
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                What the dev holds and what happens to it — locked or sold
                — is stated publicly before launch.
              </p>
            </li>
            <li className="border-l-2 border-cyan/50 pl-4">
              <p className="text-sm font-medium text-ice">
                Day 1 self-audit
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                Abyss Agent runs its own report on $ABYSS and publishes it
                unedited. If the agent can&rsquo;t survive pointing at
                itself, it doesn&rsquo;t ship.
              </p>
            </li>
          </ul>

          <div className="rounded-lg border border-steel/40 bg-panel p-6">
            <p className="font-mono-tag text-[10px] uppercase text-text-muted">
              Public wallet
            </p>
            <p className="mt-2 font-mono text-sm text-text-muted">
              Not published yet — goes live with the $ABYSS launch
              (Roadmap, Phase 4).
            </p>
            <div className="mt-6 border-t border-steel/30 pt-6">
              <p className="font-mono-tag text-[10px] uppercase text-text-muted">
                Expense log
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                Every fee collected and every cost it covers — RPC, model
                calls, hosting — will be listed here, updated as it moves.
                Nothing to show until there are real fees to account for.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
