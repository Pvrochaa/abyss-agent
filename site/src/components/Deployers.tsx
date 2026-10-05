import DepthTag from "./DepthTag";
import Reveal from "./Reveal";
import WalletGraph from "./WalletGraph";

const STATS = [
  { label: "Launches", value: "14" },
  { label: "Reached final stretch", value: "6" },
  { label: "Migrated", value: "2" },
  { label: "Lost most value < 1h", value: "11", tone: "text-gold" },
];

const LEGEND = [
  { swatch: "border-t border-dashed border-gold", label: "Shared funder" },
  { swatch: "border-t border-steel", label: "Launched by" },
  { swatch: "h-2.5 w-2.5 rounded-full border border-gold-burnt bg-void", label: "Went to zero" },
];

export default function Deployers() {
  return (
    <section id="deployers" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <DepthTag depth={3000} label="Deployers" />
        <Reveal className="grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div>
            <h2 className="max-w-md text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
              Wallets have a memory now.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-text-secondary">
              Every deployer Abyss Agent sees gets logged — how many tokens it
              launched, how many reached the final stretch, how many migrated,
              how many went to zero, whether it sold early. This runs even on
              tokens that never get a full report, at almost no cost.
            </p>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-text-secondary">
              On top of that sits a graph of who funded whom. Fresh wallets
              that all trace back to one funder stop looking like strangers.
            </p>
            <p className="mt-6 max-w-md border-l-2 border-cyan/50 pl-4 text-[14px] leading-relaxed text-ice">
              It&rsquo;s the part that&rsquo;s hardest to copy: it only exists
              with time, and it gets more useful every day the agent runs.
            </p>
          </div>

          <div className="relative rounded-xl border border-steel/40 bg-panel/70 p-5 sm:p-6">
            <span className="font-mono-tag absolute right-4 top-4 rounded border border-steel/60 px-2 py-0.5 text-[9px] uppercase text-text-muted">
              Example layout
            </span>
            <WalletGraph />
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-text-muted">
              {LEGEND.map((item) => (
                <span key={item.label} className="flex items-center gap-2">
                  <span className={item.swatch.includes("rounded") ? item.swatch : `w-5 ${item.swatch}`} />
                  {item.label}
                </span>
              ))}
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-steel/30 pt-5 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="font-mono-tag text-[9px] uppercase text-text-muted">{s.label}</dt>
                  <dd className={`mt-1 font-mono text-lg ${s.tone ?? "text-ice"}`}>{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[11px] italic text-text-muted">
              Illustrative only — no real deployer has been scored yet.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
