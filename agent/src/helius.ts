import { rateLimited, reportRateLimited } from "./rateLimiter.js";

const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
const RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

export class HeliusError extends Error {}

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  if (!HELIUS_API_KEY) throw new HeliusError("HELIUS_API_KEY is not set");

  return rateLimited(async () => {
    const res = await fetch(RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: "abyss-agent", method, params }),
    });

    if (res.status === 429) reportRateLimited();
    if (!res.ok) throw new HeliusError(`Helius RPC HTTP ${res.status}`);

    const json = (await res.json()) as { result?: T; error?: { message: string } };
    if (json.error) throw new HeliusError(json.error.message);
    return json.result as T;
  });
}

export async function getAccountData(address: string): Promise<Buffer | null> {
  const result = await rpc<{ value: { data: [string, string] } | null }>(
    "getAccountInfo",
    [address, { encoding: "base64" }]
  );
  if (!result.value) return null;
  const [base64] = result.value.data;
  return Buffer.from(base64, "base64");
}

export type LargestAccount = {
  address: string;
  uiAmount: number | null;
};

export async function getTokenLargestAccounts(mint: string): Promise<LargestAccount[]> {
  const result = await rpc<{ value: LargestAccount[] }>("getTokenLargestAccounts", [mint]);
  return result.value;
}

export async function getTokenSupply(mint: string): Promise<number | null> {
  const result = await rpc<{ value: { uiAmount: number | null } }>("getTokenSupply", [mint]);
  return result.value.uiAmount;
}

export async function getHolderConcentration(mint: string): Promise<number | null> {
  const [supply, largest] = await Promise.all([
    getTokenSupply(mint),
    getTokenLargestAccounts(mint),
  ]);
  if (!supply) return null;
  const top10 = largest.slice(0, 10).reduce((sum, h) => sum + (h.uiAmount ?? 0), 0);
  return (top10 / supply) * 100;
}

/**
 * Concentration among holders ranked #2–#11, skipping the single largest.
 * After migration, the PumpSwap pool holds most of the supply by design —
 * PumpPortal's migration event only gives a pool *type* string ("pump-amm"),
 * not the pool's actual address, so we can't exclude it by identity.
 * Empirically (checked against real migrated tokens) the pool is reliably
 * the #1 holder when it dominates, so dropping rank #1 unconditionally is a
 * simpler, more robust proxy than trying to match an address we don't have.
 * When no single holder dominates, this just drops whatever the largest
 * wallet happens to be — a small, acceptable distortion either way.
 */
export async function getHolderConcentrationExcludingLargest(mint: string): Promise<number | null> {
  const [supply, owners] = await Promise.all([getTokenSupply(mint), getTokenAccountOwners(mint)]);
  if (!supply) return null;

  const amounts = [...owners.values()].sort((a, b) => b - a);
  const rest = amounts.slice(1, 11);
  const top10 = rest.reduce((sum, a) => sum + a, 0);
  return (top10 / supply) * 100;
}

/** The owning wallet behind each of a mint's token accounts (not just the largest). */
export async function getTokenAccountOwners(mint: string): Promise<Map<string, number>> {
  // getTokenLargestAccounts gives us the account addresses, not owners — we
  // need getAccountInfo(jsonParsed) per account to resolve the owning wallet.
  const largest = await getTokenLargestAccounts(mint);
  const owners = new Map<string, number>();

  await Promise.all(
    largest.map(async (acct) => {
      try {
        const info = await rpc<{
          value: { data: { parsed: { info: { owner: string } } } } | null;
        }>("getAccountInfo", [acct.address, { encoding: "jsonParsed" }]);
        const owner = info.value?.data?.parsed?.info?.owner;
        if (owner) owners.set(owner, (owners.get(owner) ?? 0) + (acct.uiAmount ?? 0));
      } catch {
        // skip accounts we can't resolve — not worth failing the whole scan
      }
    })
  );

  return owners;
}

export type SignatureInfo = {
  signature: string;
  slot: number;
  blockTime: number | null;
};

export async function getSignaturesForAddress(
  address: string,
  limit: number
): Promise<SignatureInfo[]> {
  return rpc<SignatureInfo[]>("getSignaturesForAddress", [address, { limit }]);
}

type ParsedInstruction = {
  program?: string;
  parsed?: { type: string; info: Record<string, unknown> };
};

export type ParsedTransaction = {
  slot: number;
  blockTime: number | null;
  meta: {
    err: unknown;
    preTokenBalances: TokenBalance[];
    postTokenBalances: TokenBalance[];
  } | null;
  transaction: {
    message: {
      accountKeys: { pubkey: string }[];
      instructions: ParsedInstruction[];
    };
  };
};

export type TokenBalance = {
  accountIndex: number;
  mint: string;
  owner?: string;
  uiTokenAmount: { uiAmount: number | null };
};

export async function getParsedTransaction(signature: string): Promise<ParsedTransaction | null> {
  return rpc<ParsedTransaction | null>("getTransaction", [
    signature,
    { encoding: "jsonParsed", maxSupportedTransactionVersion: 0 },
  ]);
}
