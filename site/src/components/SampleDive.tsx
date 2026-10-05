import DepthTag from "./DepthTag";
import Reveal from "./Reveal";
import SampleReport from "./SampleReport";

const POINTS = [
  {
    title: "Facts, not adjectives",
    body: "Every line is a number someone can check on-chain. No “scam,” no “safe,” no “buy.”",
  },
  {
    title: "Two dives per token",
    body: "One in the final stretch, one after migration. The Ledger keeps both, so you can see the risk move.",
  },
  {
    title: "Graded later, in public",
    body: "At +24h, +7d and +30d the agent checks what actually happened and logs it next to the call.",
  },
];

export default function SampleDive() {
  return (
    <section id="sample" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={2300} label="Sample dive" />
          <h2 className="max-w-2xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            What a dive actually looks like.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            A made-up token, built to show the format. Switch between the two
            stages to see how the same token reads before and after it migrates.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <Reveal>
            <SampleReport />
          </Reveal>
          <Reveal className="space-y-7 lg:pt-4">
            {POINTS.map((p) => (
              <div key={p.title} className="border-l border-steel/50 pl-5">
                <h3 className="text-[15px] font-semibold">{p.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-text-secondary">{p.body}</p>
              </div>
            ))}
            <p className="text-[12px] italic text-text-muted">
              Illustrative only — not a real token, not a real deployer.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
