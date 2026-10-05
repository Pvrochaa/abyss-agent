import Image from "next/image";
import { LEVEL_BY_ID, levelChipStyle, type LevelId } from "@/lib/levels";

export default function AbyssBadge({ level }: { level: LevelId }) {
  const l = LEVEL_BY_ID[level];
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-steel/60 bg-deep px-2.5 py-1.5 shadow-[0_6px_20px_-10px_rgba(0,0,0,0.8)]">
      <Image src="/abyss-mascot-hires.jpg" alt="" width={18} height={18} className="rounded-full" />
      <span className="font-mono-tag text-[10px] uppercase text-text-secondary">Abyss Agent</span>
      <span
        className="font-mono-tag rounded-sm px-1.5 py-0.5 text-[10px] font-semibold uppercase"
        style={levelChipStyle(l)}
      >
        {l.name}
      </span>
      <span className="text-[10px] text-skylight">View dive →</span>
    </span>
  );
}
