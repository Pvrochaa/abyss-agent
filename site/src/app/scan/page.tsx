import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import ScanBox from "@/components/ScanBox";

export const metadata: Metadata = {
  title: "Scan — Abyss Agent",
  description: "Drop a pump.fun token address and get a risk dive.",
};

export default function ScanPage() {
  return (
    <PageShell>
      <ScanBox />
    </PageShell>
  );
}
