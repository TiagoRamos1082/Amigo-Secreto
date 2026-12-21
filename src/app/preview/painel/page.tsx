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
    <DrawPanel draws={examples}>
      <div className="mt-6 text-sm text-[#42605b]">
        <p>Dados de exemplo para visualização.</p>
        <div className="flex flex-wrap gap-x-5">
          <Link
            href="/preview/espaco-local"
            className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
          >
            Abrir espaço local
          </Link>
          <Link
            href="/preview/sorteio"
            className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
          >
            Experimentar preparação
          </Link>
          <Link
            href="/preview/painel/vazio"
            className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
          >
            Ver estado vazio
          </Link>
        </div>
      </div>
    </DrawPanel>
  );
}
