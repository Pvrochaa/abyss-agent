import Image from "next/image";
import Link from "next/link";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#how", label: "How it works" },
      { href: "/#levels", label: "Risk levels" },
      { href: "/#sample", label: "Sample dive" },
      { href: "/scan", label: "Scan" },
      { href: "/ledger", label: "Ledger" },
    ],
  },
  {
    title: "Build",
    links: [
      { href: "/developers", label: "Developers" },
      { href: "/methodology", label: "Methodology" },
      { href: "/#roadmap", label: "Roadmap" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/about", label: "About" },
      { href: "/vault", label: "Vault" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

export default function Footer({ railOffset = false }: { railOffset?: boolean }) {
  return (
    <footer className={`border-t border-steel/30 bg-trench/80 pb-10 pt-16 ${railOffset ? "lg:pl-28" : ""}`}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/abyss-mascot-hires.jpg"
                alt=""
                width={30}
                height={30}
                className="rounded-full border border-steel/60"
              />
              <span className="font-display text-base font-semibold text-ice">Abyss Agent</span>
            </div>
            <p className="font-mono-tag mt-4 text-[11px] uppercase text-cyan">
              Dive first. Buy later.
            </p>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-text-muted">
              Independent risk signals for pump.fun tokens in the final stretch
              and after migration. Read-only — it never holds keys or signs
              anything.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-mono-tag text-[10px] uppercase text-text-muted">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-text-secondary transition-colors hover:text-cyan"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-steel/30 pt-6 text-[12px] text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Research tool. Not financial advice. Not an accusation. Public
            on-chain data only.
          </p>
          <p className="font-mono-tag uppercase">© {new Date().getFullYear()} Abyss Agent</p>
        </div>
      </div>
    </footer>
  );
}
