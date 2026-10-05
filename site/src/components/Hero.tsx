import Image from "next/image";
import Link from "next/link";
import LiveTerminal from "./LiveTerminal";
import MarineSnow from "./MarineSnow";

const STATS = [
  { label: "Reports published", value: "—" },
  { label: "Tokens tracked", value: "—" },
  { label: "Ledger hit rate", value: "—" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-steel/30 pb-24 pt-14 lg:pl-28 lg:pt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 78% 8%, rgba(12,247,247,0.10), transparent 65%), radial-gradient(40% 35% at 10% 90%, rgba(94,184,232,0.06), transparent 70%)",
        }}
      />
      <MarineSnow />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid items-start gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-mono-tag mb-6 text-[15px] uppercase text-cyan sm:text-[16px]">
              Risk intelligence for pump.fun · read-only agent
            </p>
            <h1 className="text-[2.8rem] font-semibold leading-[1.02] tracking-tight sm:text-[3.6rem] lg:text-[4.1rem]">
              See what&rsquo;s
              <br />
              below the{" "}
              <span className="bg-linear-to-b from-ice from-40% to-skylight bg-clip-text text-transparent">
                surface.
              </span>
            </h1>
            <p className="mt-7 max-w-md text-[16px] leading-relaxed text-text-secondary">
              Abyss Agent dives into pump.fun tokens in the final stretch of the
              bonding curve, and again after they migrate. It reports the risk
              signals it can prove. Every call is logged — wins and misses,
              public.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                href="/scan"
                className="rounded bg-cyan px-6 py-3 text-[14px] font-semibold text-deep transition-shadow hover:shadow-[0_0_28px_rgba(12,247,247,0.45)]"
              >
                Dive a token
              </Link>
              <a
                href="#sample"
                className="font-mono-tag text-[12px] uppercase text-skylight transition-colors hover:text-cyan"
              >
                See a sample dive →
              </a>
            </div>

            <dl className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-steel/30 pt-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono-tag text-[10px] uppercase text-text-muted">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-mono text-lg text-skylight">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex items-center gap-2 text-[12px] text-text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
              </span>
              Agent in development — Phase 1. Counters fill in once it&rsquo;s
              live. No invented numbers.
            </p>
          </div>

          <div className="flex flex-col items-center gap-8">
            <div className="relative h-[300px] w-[300px] sm:h-[380px] sm:w-[380px] lg:h-[420px] lg:w-[420px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, rgba(12,247,247,0.22), rgba(4,9,28,0) 70%)",
                }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-[6%] animate-sonar rounded-full border border-cyan/50"
              />
              <span
                aria-hidden="true"
                className="absolute inset-[6%] animate-sonar rounded-full border border-cyan/40 [animation-delay:1.8s]"
              />
              <div className="absolute inset-[6%] overflow-hidden rounded-full border border-steel/70 shadow-[0_0_60px_-10px_rgba(12,247,247,0.35)]">
                <Image
                  src="/abyss-mascot-hires.jpg"
                  alt="Abyss Agent mascot — a cybernetic pixel-art octopus"
                  fill
                  sizes="420px"
                  className="scale-[1.12] object-cover"
                  priority
                />
              </div>
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="49"
                  fill="none"
                  stroke="var(--color-steel)"
                  strokeWidth="0.3"
                  strokeDasharray="0.6 3.4"
                />
              </svg>
            </div>
            <LiveTerminal />
          </div>
        </div>
      </div>
    </section>
  );
}
