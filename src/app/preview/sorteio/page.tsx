import type { Metadata } from "next";
import Link from "next/link";
import DraftEditor from "@/features/draws/components/draft-editor";

export const metadata: Metadata = {
  title: "Prévia de sorteio | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function DraftPreview() {
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6dacc] pb-5">
          <Link
            href="/preview/painel"
            className="inline-flex min-h-11 items-center font-semibold text-[#236a64] hover:underline"
          >
            ← Voltar ao painel
          </Link>
          <span className="rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
            Prévia interativa
          </span>
        </header>
        <div className="py-8 sm:py-10">
          <p className="text-sm font-semibold text-[#236a64]">Área do organizador</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Preparar sorteio</h1>
          <p className="mt-2 max-w-xl text-[#42605b]">
            Experimente editar o nome e os participantes. As alterações desta prévia são locais e se
            perdem ao recarregar.
          </p>
        </div>
        <DraftEditor />
      </div>
    </main>
  );
}
