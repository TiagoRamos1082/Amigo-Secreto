import type { Metadata } from "next";
import Link from "next/link";
import DrawPanel from "@/features/draws/components/draw-panel";

export const metadata: Metadata = {
  title: "Prévia do painel vazio | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function EmptyPanelPreview() {
  return (
    <>
      <DrawPanel draws={[]} />
      <div className="bg-[#fff8ed] px-4 pb-8 text-sm sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link href="/preview/painel" className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline">Voltar à prévia com sorteios</Link>
        </div>
      </div>
    </>
  );
}
