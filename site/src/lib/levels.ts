import type { CSSProperties } from "react";

export type LevelId = "surface" | "twilight" | "midnight" | "abyss";

export type Level = {
  id: LevelId;
  name: string;
  color: string;
  text: string;
  ring?: boolean;
  body: string;
};

export const LEVELS: Level[] = [
  {
    id: "surface",
    name: "Surface",
    color: "#0cf7f7",
    text: "#04091c",
    body: "Holders spread out, no unusual dev position, liquidity in line with the curve.",
  },
  {
    id: "twilight",
    name: "Twilight",
    color: "#e3b246",
    text: "#04091c",
    body: "A few signals worth watching: light concentration, young socials, a short history.",
  },
  {
    id: "midnight",
    name: "Midnight",
    color: "#9e7a2e",
    text: "#fffbea",
    body: "Several signals stacking up: linked wallets, a heavy dev bag, a deployer with a rough pattern.",
  },
  {
    id: "abyss",
    name: "Abyss",
    color: "#000000",
    text: "#fffbea",
    ring: true,
    body: "The strongest combination of signals the rules can find. The token disappears into it.",
  },
];

export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l])) as Record<
  LevelId,
  Level
>;

export function levelChipStyle(level: Level): CSSProperties {
  return {
    background: level.color,
    color: level.text,
    boxShadow: level.ring ? "inset 0 0 0 1px #fffbea" : undefined,
  };
}
