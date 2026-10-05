import {
  getParsedTransaction,
  getSignaturesForAddress,
  getTokenAccountOwners,
  getTokenSupply,
  type ParsedTransaction,
} from "./helius.js";

export async function getDevHoldingPct(mint: string, creator: string): Promise<number | null> {
  const [supply, owners] = await Promise.all([getTokenSupply(mint), getTokenAccountOwners(mint)]);
  if (!supply) return null;
  const devAmount = owners.get(creator) ?? 0;
  return (devAmount / supply) * 100;
}

export type EarlyBuyer = {
  wallet: string;
  slot: number;
  tokenAmount: number;
};

function findBuyerInTx(
  tx: ParsedTransaction,
  mint: string,
  excludeOwner: string
): { owner: string; delta: number } | null {
  if (!tx.meta || tx.meta.err) return null;

  const pre = tx.meta.preTokenBalances.filter((b) => b.mint === mint);
  const post = tx.meta.postTokenBalances.filter((b) => b.mint === mint);

  for (const p of post) {
    const owner = p.owner;
    if (!owner || owner === excludeOwner) continue;
    const before = pre.find((b) => b.accountIndex === p.accountIndex)?.uiTokenAmount.uiAmount ?? 0;
    const after = p.uiTokenAmount.uiAmount ?? 0;
    if (after > before) return { owner, delta: after - before };
  }
  return null;
}

/**
 * Walks the bonding curve's transaction history from the start, picking out
 * the first N wallets that bought (not sold). Capped to the most recent
 * 1000 signatures — fine for a token still in its final stretch, since it
 * hasn't had time to rack up more trades than that.
 */
export async function getEarlyBuyers(
  bondingCurveKey: string,
  mint: string,
  maxBuyers = 15
): Promise<EarlyBuyer[]> {
  const sigs = await getSignaturesForAddress(bondingCurveKey, 1000);
  const oldestFirst = [...sigs].reverse();

  const buyers: EarlyBuyer[] = [];
  const seen = new Set<string>();

  for (const sig of oldestFirst) {
    if (buyers.length >= maxBuyers) break;
    try {
      const tx = await getParsedTransaction(sig.signature);
      if (!tx) continue;
      const buy = findBuyerInTx(tx, mint, bondingCurveKey);
      if (buy && !seen.has(buy.owner)) {
        seen.add(buy.owner);
        buyers.push({ wallet: buy.owner, slot: tx.slot, tokenAmount: buy.delta });
      }
    } catch {
      // one bad signature shouldn't stop the scan
    }
  }

  return buyers;
}

export type Bundle = { slot: number; wallets: string[] };

/** Distinct wallets that bought in the exact same slot — a strong signal of a single bundled transaction. */
export function detectBundles(buyers: EarlyBuyer[]): Bundle[] {
  const bySlot = new Map<number, string[]>();
  for (const b of buyers) {
    const arr = bySlot.get(b.slot) ?? [];
    arr.push(b.wallet);
    bySlot.set(b.slot, arr);
  }
  return [...bySlot.entries()]
    .filter(([, wallets]) => wallets.length > 1)
    .map(([slot, wallets]) => ({ slot, wallets }));
}

function findIncomingTransferSource(
  tx: ParsedTransaction,
  wallet: string
): string | null {
  for (const ix of tx.transaction.message.instructions) {
    if (ix.program === "system" && ix.parsed?.type === "transfer") {
      const info = ix.parsed.info as { source: string; destination: string };
      if (info.destination === wallet) return info.source;
    }
  }
  return null;
}

/**
 * Finds who funded a wallet with its first SOL. Only checks a wallet's
 * earliest few transactions — sniper/bundle wallets are usually fresh
 * burners with barely any history before the buy we already found.
 */
export async function getFunder(wallet: string): Promise<string | null> {
  const sigs = await getSignaturesForAddress(wallet, 1000);
  const oldestFirst = [...sigs].reverse().slice(0, 5);

  for (const sig of oldestFirst) {
    try {
      const tx = await getParsedTransaction(sig.signature);
      if (!tx) continue;
      const source = findIncomingTransferSource(tx, wallet);
      if (source) return source;
    } catch {
      // try the next one
    }
  }
  return null;
}

export type FunderGroup = { funder: string; wallets: string[] };

/** Groups early buyers by shared funding wallet — wallets that look unrelated but were all paid by the same source. */
export async function buildFunderGraph(
  buyers: EarlyBuyer[],
  maxTrace = 8
): Promise<FunderGroup[]> {
  const sample = buyers.slice(0, maxTrace);
  const resolved = await Promise.all(
    sample.map(async (b) => ({ wallet: b.wallet, funder: await getFunder(b.wallet).catch(() => null) }))
  );

  const byFunder = new Map<string, string[]>();
  for (const r of resolved) {
    if (!r.funder) continue;
    const arr = byFunder.get(r.funder) ?? [];
    arr.push(r.wallet);
    byFunder.set(r.funder, arr);
  }

  return [...byFunder.entries()]
    .filter(([, wallets]) => wallets.length > 1)
    .map(([funder, wallets]) => ({ funder, wallets }));
}
