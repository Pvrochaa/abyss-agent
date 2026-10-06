import DepthTag from "./DepthTag";
import Reveal from "./Reveal";

const RULES = [
  {
    title: "No calls",
    body: "Never says “buy” or “sell,” and never predicts price. The day it does, it stops being an audit tool.",
  },
  {
    title: "No verdicts",
    body: "Never calls a project a scam. It reports the data — “dev holds 38%” — and lets the data speak.",
  },
  {
    title: "No “safe”",
    body: "The lightest level is Surface, not safe. No badge, API or partner integration may say otherwise.",
  },
  {
    title: "No promises of accuracy",
    body: "It will be wrong sometimes. The Ledger exists to show exactly when.",
  },
  {
    title: "No revenue share",
    body: "Holders get product benefits, never a cut of fees or revenue.",
  },
  {
    title: "No insurance",
    body: "No reimbursement pools, no cover for losses. That's a regulated financial product, and this isn't one.",
  },
];

export default function Limits() {
  return (
    <section id="limits" className="bg-panel-raised/25 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={6000} label="Limits" />
          <h2 className="max-w-xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            What Abyss Agent will never do.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            The trench floor. These rules don&rsquo;t move with the roadmap, the
            token, or a partner deal.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RULES.map((rule) => (
              <li
                key={rule.title}
                className="rounded-lg border border-steel/30 bg-panel/50 p-5 transition-colors duration-200 hover:border-cream/30"
              >
                <h3 className="text-[15px] font-semibold">{rule.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{rule.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
