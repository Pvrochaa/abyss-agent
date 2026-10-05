import { NextRequest, NextResponse } from "next/server";
import { getHolderSnapshot, HeliusError } from "@/lib/helius";

// Base58, 32–44 chars — loose shape check for a Solana address.
// Helius itself is the source of truth; this just filters obvious junk early.
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export async function GET(req: NextRequest) {
  const mint = req.nextUrl.searchParams.get("mint")?.trim();

  if (!mint) {
    return NextResponse.json({ error: "Missing ?mint=" }, { status: 400 });
  }
  if (!MINT_RE.test(mint)) {
    return NextResponse.json({ error: "That doesn't look like a Solana address." }, { status: 400 });
  }

  try {
    const snapshot = await getHolderSnapshot(mint);

    if (!snapshot.supply || snapshot.supply.uiAmount === null) {
      return NextResponse.json(
        { error: "No token found at that address." },
        { status: 404 }
      );
    }

    return NextResponse.json(snapshot);
  } catch (err) {
    if (err instanceof HeliusError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    return NextResponse.json({ error: "Unexpected error reading the chain." }, { status: 500 });
  }
}
