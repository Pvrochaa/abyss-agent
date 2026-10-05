import Link from "next/link";
import DepthTag from "./DepthTag";
import Reveal from "./Reveal";
import { LEVELS } from "@/lib/levels";

export default function RiskLevels() {
  return (
    <section id="levels" className="border-b border-steel/30 py-28 lg:pl-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <DepthTag depth={1500} label="Risk levels" />
          <h2 className="max-w-xl text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
            A level is a summary, not a verdict.
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
            Four levels, ordered by how many signals stack up. There&rsquo;s no
            red in the palette on purpose — the heaviest level is black, not
            alarm-colored. And there is no &ldquo;safe&rdquo;: the lightest
            level is Surface.
          </p>
        </Reveal>

        <Reveal className="mt-14">
          <div aria-hidden="true" className="mb-6">
            <div
              className="h-1.5 rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, #0cf7f7 0%, #e3b246 38%, #9e7a2e 68%, #000 100%)",
                boxShadow: "inset 0 0 0 1px rgba(255,251,234,0.18)",
              }}
            />
            <div className="font-mono-tag mt-2 flex justify-between text-[10px] uppercase text-text-muted">
              <span>Fewer signals</span>
              <span>More signals</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((level, i) => (
              <div
                key={level.id}
                className="flex h-full flex-col justify-between rounded-lg p-6 transition-transform duration-200 ease-out hover:-translate-y-1.5"
                style={{
                  background: level.color,
                  color: level.text,
                  boxShadow: level.ring
                    ? "inset 0 0 0 1px #fffbea, 0 0 34px -8px rgba(255,251,234,0.35)"
                    : undefined,
                }}
              >
                <div>
                  <span className="font-mono-tag text-[10px] uppercase opacity-60">
                    Level {i + 1} / 4
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold" style={{ color: level.text }}>
                    {level.name}
                  </h3>
                  <p className="mt-3 text-[13px] leading-relaxed opacity-90">{level.body}</p>
                </div>
                <span className="font-mono-tag mt-6 text-[10px] uppercase opacity-60">
                  {level.color}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        <p className="mt-8 max-w-lg text-[13px] text-text-muted">
          Every signal&rsquo;s weight is documented and versioned in the open — if
          the rules change, an old report stays readable against the ruleset it
          was scored under.{" "}
          <Link
            href="/methodology"
            className="text-skylight underline underline-offset-2 transition-colors hover:text-cyan"
          >
            Read the methodology →
          </Link>
        </p>
      </div>
    </section>
  );
}
