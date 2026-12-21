import type { Metadata } from "next";
import Link from "next/link";
import ParticipantResult from "@/features/draws/components/participant-result";

export const metadata: Metadata = {
  title: "Prévia do resultado | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function ResultPreview() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#fff8ed] px-4 py-8 text-[#183c38] sm:py-12">
      <div className="mb-5 flex w-full max-w-lg flex-wrap items-center justify-between gap-3">
        <Link
          href="/preview/sorteio"
          className="inline-flex min-h-11 items-center font-semibold text-[#236a64] hover:underline"
        >
          ← Voltar à preparação
        </Link>
        <span className="rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
          Exemplo visual
        </span>
      </div>
      <ParticipantResult drawName="Amigo secreto da família" recipientName="Carla" />
      <p className="mt-4 max-w-lg text-center text-sm text-[#42605b]">
        Nome fictício para demonstrar a tela do participante.
      </p>
    </main>
  );
}
