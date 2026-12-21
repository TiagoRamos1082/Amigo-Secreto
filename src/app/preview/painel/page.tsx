import type { Metadata } from "next";
import Link from "next/link";
import DrawPanel from "@/features/draws/components/draw-panel";
import type { DrawSummary } from "@/features/draws/components/draw-list";

export const metadata: Metadata = {
  title: "Prévia do painel | Amigo Secreto",
  robots: { index: false, follow: false },
};

const examples: DrawSummary[] = [
  { id: "familia", name: "Amigo secreto da família", status: "draft", participantCount: 8 },
  { id: "equipe", name: "Troca de presentes da equipe", status: "completed", participantCount: 12 },
  { id: "amigos", name: "Encontro dos amigos", status: "draft", participantCount: 5 },
];

export default function PanelPreview() {
  return (
    <>
      <DrawPanel draws={examples} />
      <div className="bg-[#fff8ed] px-4 pb-8 text-sm text-[#42605b] sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p>Dados de exemplo para visualização.</p>
          <Link href="/preview/sorteio" className="mr-5 inline-flex min-h-11 items-center font-semibold text-[#236a64] underline">Experimentar preparação</Link>
          <Link href="/preview/painel/vazio" className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline">Ver estado vazio</Link>
        </div>
      </div>
    </>
  );
}
