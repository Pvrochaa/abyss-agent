import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Vault from "@/components/Vault";

export const metadata: Metadata = {
  title: "Vault — Abyss Agent",
  description: "Where $ABYSS fees go, and what holders do and don't get.",
};

export default function VaultPage() {
  return (
    <PageShell>
      <Vault />
    </PageShell>
  );
}
