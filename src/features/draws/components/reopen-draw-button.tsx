"use client";

import { reopenDraw } from "../data/actions";
import SubmitButton from "@/components/submit-button";

export default function ReopenDrawButton({ drawId }: { drawId: string }) {
  return (
    <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5">
      <h2 className="text-xl font-bold">Refazer sorteio</h2>
      <p className="mt-2 text-sm text-[#42605b]">
        Volte à preparação com os mesmos participantes e regras. Os links anteriores deixarão de
        funcionar.
      </p>
      <form
        action={reopenDraw.bind(null, drawId)}
        className="mt-4"
        onSubmit={(event) => {
          if (
            !window.confirm("Reabrir o sorteio? Todos os links anteriores deixarão de funcionar.")
          )
            event.preventDefault();
        }}
      >
        <SubmitButton
          className="min-h-11 rounded-full border border-[#236a64] px-5 font-semibold text-[#236a64]"
          loadingText="Reabrindo..."
        >
          Voltar à validação
        </SubmitButton>
      </form>
    </section>
  );
}
