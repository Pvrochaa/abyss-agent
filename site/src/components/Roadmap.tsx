import DepthTag from "./DepthTag";
import Reveal from "./Reveal";

const PHASES = [
  {
    n: "Phase 1",
    title: "Live MVP",
    body: "Detection, deterministic scoring, AI-written reports, live feed. No token. The Ledger starts filling with real outcomes.",
    now: true,
  },
  {
    n: "Phase 2",
    title: "Proof",
    body: "Real 24h / 7d / 30d follow-ups, public backtests by level, deployer reputation and wallet graph, open scan page, a first classifier trained on Ledger outcomes.",
  },
  {
    n: "Phase 3",
    title: "Distribution",
    body: "Public API, embeddable badge, wallet login and holder benefits.",
  },
  {
    n: "Phase 4",
    title: "Infrastructure",
    body: "On-chain risk oracle, licensing for aggregators, screening for exchanges and funds.",
  },
];

export default function Roadmap() {
  return (
    <section id="roadmap" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={5200} label="Roadmap" />
          <h2 className="max-w-xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            The token comes late, on purpose.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            Each phase needs the one before it. Without a real track record in
            the Ledger, nothing after Phase 1 has anything to stand on.
          </p>
        </Reveal>

        <Reveal className="mt-16">
          <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-[7px] top-2 w-px bg-linear-to-b from-cyan/70 via-steel/60 to-steel/20 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto lg:bg-linear-to-r"
            />
            {PHASES.map((p) => (
              <li key={p.n} className="relative pl-9 lg:pl-0 lg:pt-11">
                <span className="absolute left-0 top-0.5 flex h-[15px] w-[15px] lg:top-0">
                  {p.now && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-50" />
                  )}
                  <span
                    className={`relative inline-flex h-[15px] w-[15px] rounded-full border ${
                      p.now ? "border-cyan bg-cyan" : "border-steel bg-deep"
                    }`}
                  />
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tag text-[10px] uppercase text-cyan">{p.n}</span>
                  {p.now && (
                    <span className="font-mono-tag rounded bg-cyan/15 px-1.5 py-0.5 text-[9px] uppercase text-cyan">
                      Now
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{p.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-12">
          <div className="flex flex-col gap-2 rounded-lg border border-gold/40 bg-gold/5 px-5 py-4 sm:flex-row sm:items-center sm:gap-5">
            <span className="font-mono-tag shrink-0 text-[11px] uppercase text-gold">Token gate</span>
            <p className="text-[14px] text-text-secondary">
              <span className="font-semibold text-ice">$ABYSS</span> launches only after
              Phase 2 is running on real data. Never before — and the agent audits
              its own token on day one, unedited.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
