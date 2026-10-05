// Layout of the pump.fun bonding curve account (Anchor struct), little-endian:
//   0..8   discriminator
//   8..16  virtualTokenReserves  (u64)
//   16..24 virtualSolReserves    (u64)
//   24..32 realTokenReserves     (u64)
//   32..40 realSolReserves       (u64)
//   40..48 tokenTotalSupply      (u64)
//   48     complete              (bool)
const LAMPORTS_PER_SOL = 1_000_000_000n;

// pump.fun migrates once real SOL reserves hit ~85 SOL.
const MIGRATION_SOL_THRESHOLD = 85n * LAMPORTS_PER_SOL;

export type BondingCurveState = {
  virtualTokenReserves: bigint;
  virtualSolReserves: bigint;
  realTokenReserves: bigint;
  realSolReserves: bigint;
  tokenTotalSupply: bigint;
  complete: boolean;
  progress: number; // 0..1 toward the migration threshold
};

export function decodeBondingCurve(data: Buffer): BondingCurveState {
  if (data.length < 49) {
    throw new Error(`Bonding curve account too short: ${data.length} bytes`);
  }

  const virtualTokenReserves = data.readBigUInt64LE(8);
  const virtualSolReserves = data.readBigUInt64LE(16);
  const realTokenReserves = data.readBigUInt64LE(24);
  const realSolReserves = data.readBigUInt64LE(32);
  const tokenTotalSupply = data.readBigUInt64LE(40);
  const complete = data.readUInt8(48) === 1;

  const progress =
    Number((realSolReserves * 10_000n) / MIGRATION_SOL_THRESHOLD) / 10_000;

  return {
    virtualTokenReserves,
    virtualSolReserves,
    realTokenReserves,
    realSolReserves,
    tokenTotalSupply,
    complete,
    progress: Math.min(progress, 1),
  };
}

export function solReservesToNumber(lamports: bigint): number {
  return Number(lamports) / Number(LAMPORTS_PER_SOL);
}
