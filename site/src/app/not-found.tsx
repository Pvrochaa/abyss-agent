import Link from "next/link";
import PageShell from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="mx-auto flex max-w-2xl flex-col items-start px-6 py-24">
        <p className="font-mono-tag text-[12px] uppercase text-cyan">Depth 404m</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">Nothing down here.</h1>
        <p className="mt-5 text-[15px] leading-relaxed text-text-secondary">
          This page doesn&rsquo;t exist — or it sank. If you were looking for a
          token report, it may not have been published yet.
        </p>
        <div className="mt-10 flex flex-wrap gap-5">
          <Link
            href="/"
            className="rounded bg-cyan px-5 py-2.5 text-[13px] font-semibold text-deep transition-shadow hover:shadow-[0_0_24px_rgba(12,247,247,0.45)]"
          >
            Back to the surface
          </Link>
          <Link
            href="/ledger"
            className="font-mono-tag self-center text-[12px] uppercase text-skylight transition-colors hover:text-cyan"
          >
            Open the Ledger →
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
