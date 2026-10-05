import "server-only";

const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
// Helius DAS API (getAsset) shares the same JSON-RPC endpoint as regular RPC.
const RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

class HeliusError extends Error {}

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  if (!HELIUS_API_KEY) {
    throw new HeliusError("HELIUS_API_KEY is not set");
  }

  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: "abyss", method, params }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new HeliusError(`Helius RPC HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.error) {
    throw new HeliusError(json.error.message ?? "Helius RPC error");
  }
  return json.result as T;
}

export type TokenSupply = {
  amount: string;
  decimals: number;
  uiAmount: number | null;
};

export async function getTokenSupply(mint: string): Promise<TokenSupply> {
  const result = await rpc<{ value: TokenSupply }>("getTokenSupply", [mint]);
  return result.value;
}

export type LargestAccount = {
  address: string;
  amount: string;
  decimals: number;
  uiAmount: number | null;
};

export async function getTokenLargestAccounts(mint: string): Promise<LargestAccount[]> {
  const result = await rpc<{ value: LargestAccount[] }>("getTokenLargestAccounts", [mint]);
  return result.value;
}

export type AssetMetadata = {
  name: string | null;
  symbol: string | null;
  image: string | null;
};

export async function getAsset(mint: string): Promise<AssetMetadata> {
  try {
    const result = await rpc<{
      content?: {
        metadata?: { name?: string; symbol?: string };
        links?: { image?: string };
        files?: { uri?: string }[];
      };
    }>("getAsset", [mint]);

    return {
      name: result.content?.metadata?.name ?? null,
      symbol: result.content?.metadata?.symbol ?? null,
      image: result.content?.links?.image ?? result.content?.files?.[0]?.uri ?? null,
    };
  } catch {
    // Not every mint resolves through the DAS API (fresh pump.fun tokens
    // sometimes lag behind); metadata is a nice-to-have, never a blocker.
    return { name: null, symbol: null, image: null };
  }
}

export type HolderSnapshot = {
  mint: string;
  supply: TokenSupply;
  metadata: AssetMetadata;
  topHolders: LargestAccount[];
  top10SupplyPct: number | null;
};

export async function getHolderSnapshot(mint: string): Promise<HolderSnapshot> {
  const [supply, topHolders, metadata] = await Promise.all([
    getTokenSupply(mint),
    getTokenLargestAccounts(mint),
    getAsset(mint),
  ]);

  const totalUi = supply.uiAmount ?? 0;
  const top10Ui = topHolders.slice(0, 10).reduce((sum, h) => sum + (h.uiAmount ?? 0), 0);
  const top10SupplyPct = totalUi > 0 ? (top10Ui / totalUi) * 100 : null;

  return { mint, supply, metadata, topHolders, top10SupplyPct };
}

export { HeliusError };
