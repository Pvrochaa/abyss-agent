"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Snapshot = {
  mint: string;
  supply: { uiAmount: number | null; decimals: number };
  metadata: { name: string | null; symbol: string | null; image: string | null };
  topHolders: { address: string; uiAmount: number | null }[];
  top10SupplyPct: number | null;
};

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: Snapshot };

function formatAmount(n: number | null) {
  if (n === null) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export default function ScanBox() {
  const [mint, setMint] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = mint.trim();
    if (!trimmed) return;

    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/dive?mint=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok) {
        setState({ status: "error", message: data.error ?? "Something went wrong." });
        return;
      }
      setState({ status: "ok", data });
    } catch {
      setState({ status: "error", message: "Couldn't reach the chain. Try again." });
    }
  }

  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-6">
        <p className="font-mono-tag mb-4 text-[12px] uppercase text-cyan">Scan</p>
        <h1 className="text-3xl font-semibold sm:text-[2.6rem] sm:leading-[1.1]">
          Drop an address. Get the dive.
        </h1>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-text-secondary">
          Live on-chain lookup via Helius: supply, metadata and holder
          concentration for any Solana token. The full risk score — dev wallet,
          deployer history, linked wallets — is still Phase 2; this is the first
          real slice of it.
        </p>

        <form onSubmit={onSubmit} className="mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label htmlFor="scan-mint" className="sr-only">
            Token mint address
          </label>
          <input
            id="scan-mint"
            type="text"
            value={mint}
            onChange={(e) => setMint(e.target.value)}
            placeholder="Paste a Solana token address…"
            className="font-mono flex-1 rounded border border-steel/50 bg-panel px-4 py-3 text-sm text-ice placeholder:text-text-muted focus:border-cyan"
          />
          <button
            type="submit"
            disabled={state.status === "loading" || !mint.trim()}
            className="rounded bg-cyan px-5 py-3 text-[13px] font-semibold text-deep transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {state.status === "loading" ? "Diving…" : "Dive"}
          </button>
        </form>

        {state.status === "error" && (
          <p role="alert" className="mt-4 text-[13px] text-gold">
            {state.message}
          </p>
        )}

        {state.status === "ok" && (
          <div className="mt-10 overflow-hidden rounded-xl border border-steel/50 bg-panel/70">
            <div className="flex flex-wrap items-center gap-4 border-b border-steel/40 px-5 py-4">
              {state.data.metadata.image ? (
                <Image
                  src={state.data.metadata.image}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="rounded-full border border-steel/60 object-cover"
                />
              ) : (
                <span className="font-mono flex h-10 w-10 items-center justify-center rounded-full border border-steel/70 bg-deep text-[11px] text-skylight">
                  ?
                </span>
              )}
              <div>
                <p className="text-sm font-semibold text-ice">
                  {state.data.metadata.name ?? "Unknown token"}{" "}
                  {state.data.metadata.symbol && (
                    <span className="text-text-muted">${state.data.metadata.symbol}</span>
                  )}
                </p>
                <p className="font-mono break-all text-[11px] text-text-muted">{state.data.mint}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-px bg-steel/20 sm:grid-cols-3">
              <div className="bg-panel/70 px-5 py-4">
                <dt className="font-mono-tag text-[9px] uppercase text-text-muted">Supply</dt>
                <dd className="mt-1 font-mono text-ice">{formatAmount(state.data.supply.uiAmount)}</dd>
              </div>
              <div className="bg-panel/70 px-5 py-4">
                <dt className="font-mono-tag text-[9px] uppercase text-text-muted">Top 10 holders</dt>
                <dd className="mt-1 font-mono text-ice">
                  {state.data.top10SupplyPct !== null ? `${state.data.top10SupplyPct.toFixed(1)}%` : "—"}
                </dd>
              </div>
              <div className="bg-panel/70 px-5 py-4">
                <dt className="font-mono-tag text-[9px] uppercase text-text-muted">Holders returned</dt>
                <dd className="mt-1 font-mono text-ice">{state.data.topHolders.length}</dd>
              </div>
            </dl>

            <p className="border-t border-steel/40 px-5 py-4 text-[12px] leading-relaxed text-text-muted">
              This is raw on-chain data, not a risk level — the scoring rules
              that turn this into Surface / Twilight / Midnight / Abyss haven&rsquo;t
              shipped yet. See{" "}
              <Link href="/#sample" className="text-skylight underline underline-offset-2 hover:text-cyan">
                what a full dive will look like
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
