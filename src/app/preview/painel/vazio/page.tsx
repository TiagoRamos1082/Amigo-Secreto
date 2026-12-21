import type { Metadata } from "next";
import Link from "next/link";
import DrawPanel from "@/features/draws/components/draw-panel";

export const metadata: Metadata = {
  title: "Prévia do painel vazio | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function EmptyPanelPreview() {
  return (
    <DrawPanel draws={[]}>
      <div className="mt-4">
        <Link
          href="/preview/painel"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#236a64] underline"
        >
          Voltar à prévia com sorteios
        </Link>
      </div>
    </DrawPanel>
  );
}
