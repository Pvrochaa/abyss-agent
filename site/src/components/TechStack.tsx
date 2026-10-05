import DepthTag from "./DepthTag";
import Reveal from "./Reveal";

const LAYERS = [
  { label: "Detection", detail: "PumpPortal / Helius — WebSocket" },
  { label: "On-chain data", detail: "Helius RPC — read-only, never signs" },
  { label: "Wallet graph", detail: "Own index of who funded whom" },
  { label: "Scoring", detail: "Deterministic rules, versioned, open" },
  { label: "Classifier", detail: "Trained on Ledger outcomes, backtested in public", planned: true },
  { label: "Report writing", detail: "One swappable model call — generateReport(data)" },
  { label: "Storage", detail: "Postgres (Supabase)" },
  { label: "Oracle", detail: "Levels published to a Solana program", planned: true },
  { label: "Site", detail: "Next.js — live feed, one page per report" },
];

export default function TechStack() {
  return (
    <section id="tech" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={4400} label="Build" />
          <h2 className="max-w-xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            No single point of lock-in.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            The model that writes the report sits behind one function. Swap it
            without touching detection, scoring, or storage. The agent reads the
            chain; it never holds a key.
          </p>
        </Reveal>

        <Reveal className="mt-12 flex flex-col">
          {LAYERS.map((layer, i) => (
            <div
              key={layer.label}
              className="group flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-steel/30 px-2 py-4 transition-colors duration-200 last:border-b hover:bg-panel/40"
            >
              <span className="font-mono-tag w-6 shrink-0 text-xs text-text-muted transition-colors group-hover:text-cyan">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="w-36 shrink-0 text-sm font-medium text-ice sm:w-44">{layer.label}</span>
              <span className="font-mono text-[13px] text-skylight/80">{layer.detail}</span>
              {layer.planned && (
                <span className="font-mono-tag ml-auto rounded border border-steel/60 px-1.5 py-0.5 text-[9px] uppercase text-text-muted">
                  Planned
                </span>
              )}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
