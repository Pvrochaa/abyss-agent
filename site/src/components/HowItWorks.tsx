import DepthTag from "./DepthTag";
import Reveal from "./Reveal";

const STEPS = [
  {
    n: "01",
    title: "Detect",
    body: "Watches the bonding curve and migration events over WebSocket. Only two moments trigger a dive: a token entering the final stretch, or a token migrating to PumpSwap.",
  },
  {
    n: "02",
    title: "Collect",
    body: "Pulls public on-chain data: holder concentration, the dev wallet, sniper and bundle wallets, linked wallets, deployer history, and how old the socials actually are.",
  },
  {
    n: "03",
    title: "Score",
    body: "Deterministic, versioned rules turn the raw data into a level. The model never decides the risk — it only writes from a score it didn't choose.",
  },
  {
    n: "04",
    title: "Report",
    body: "A language model writes a short report from the score. Verifiable facts only — “dev holds 38% of supply,” never “this is a scam” and never “buy” or “sell.”",
  },
  {
    n: "05",
    title: "Follow up",
    body: "Comes back to the same token at 24h, 7d and 30d, and logs what actually happened — into the Ledger, next to the original call.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={700} label="How it dives" />
          <h2 className="max-w-xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            Five steps. No step is a guess.
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            The agent doesn&rsquo;t watch every token. It only surfaces twice
            in a token&rsquo;s life — and both times, it follows the same
            pipeline.
          </p>
        </Reveal>

        <Reveal className="mt-14">
          <ol className="grid gap-px overflow-hidden rounded-lg border border-steel/30 bg-steel/20 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step) => (
              <li
                key={step.n}
                className="group bg-deep p-6 transition-colors duration-200 hover:bg-panel-raised"
              >
                <span className="font-mono text-xs text-cyan">{step.n}</span>
                <span className="ml-2 inline-block h-px w-6 bg-steel align-middle transition-all duration-300 group-hover:w-10 group-hover:bg-cyan" />
                <h3 className="mt-3 text-base font-semibold text-ice">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
