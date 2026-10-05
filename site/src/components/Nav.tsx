"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#sample", label: "Sample dive" },
  { href: "/ledger", label: "Ledger" },
  { href: "/developers", label: "Developers" },
  { href: "/vault", label: "Vault" },
];

function isActive(pathname: string, href: string) {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav({ railOffset = false }: { railOffset?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300 ${
        scrolled || open ? "border-steel/40 bg-deep/90" : "border-transparent bg-deep/40"
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between px-6 py-4 ${railOffset ? "lg:pl-28" : ""}`}
      >
        <Link href="/" className="group flex items-center gap-2.5">
          <Image
            src="/abyss-mascot-hires.jpg"
            alt=""
            width={34}
            height={34}
            className="rounded-full border border-steel/60 object-cover transition-shadow duration-300 group-hover:shadow-[0_0_14px_rgba(12,247,247,0.45)]"
          />
          <span className="font-display text-lg font-semibold tracking-tight text-ice">
            Abyss Agent
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`font-mono-tag relative text-[11px] uppercase transition-colors hover:text-cyan ${
                  active ? "text-cyan" : "text-text-secondary"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-[21px] left-0 right-0 h-px bg-cyan" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/scan"
            className="font-mono-tag rounded bg-cyan px-3.5 py-1.5 text-[11px] font-semibold uppercase text-deep transition-[box-shadow,opacity] hover:shadow-[0_0_18px_rgba(12,247,247,0.45)]"
          >
            Dive a token
          </Link>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-8 w-8 flex-col items-center justify-center gap-[5px] lg:hidden"
          >
            <span
              className={`h-px w-5 bg-ice transition-all duration-300 ${open ? "translate-y-[3px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-5 bg-ice transition-all duration-300 ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`grid overflow-hidden bg-deep transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
          open ? "grid-rows-[1fr] border-t border-steel/30" : "grid-rows-[0fr]"
        }`}
      >
        <nav aria-label="Mobile" className="flex min-h-0 flex-col px-6">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`font-mono-tag border-b border-steel/20 py-3.5 text-[12px] uppercase transition-colors hover:text-cyan ${
                isActive(pathname, link.href) ? "text-cyan" : "text-text-secondary"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/methodology"
            onClick={() => setOpen(false)}
            className="font-mono-tag py-3.5 text-[12px] uppercase text-text-secondary transition-colors hover:text-cyan"
          >
            Methodology
          </Link>
        </nav>
      </div>
    </header>
  );
}
