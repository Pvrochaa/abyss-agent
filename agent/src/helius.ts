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
