"use client";

import { useActionState } from "react";
import SubmitButton from "@/components/submit-button";
import LinkDistribution from "./link-distribution";
import ReopenDrawButton from "./reopen-draw-button";
import { completeDraw } from "../data/complete-draw";
import type { CompletionState } from "../domain/completion-state";

const initialState: CompletionState = {
  message: "",
  links: [],
};

export default function CompleteDrawForm({ drawId }: { drawId: string }) {
  const [state, action] = useActionState(completeDraw, initialState);

  return (
    <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5">
      <h2 className="text-xl font-bold">Concluir sorteio</h2>
      <p className="mt-2 text-sm text-[#42605b]">
        Depois de concluir, você pode distribuir os links ou reabrir o sorteio para revisar as
        regras e gerar novos links.
      </p>

      {!state.links.length && (
        <form action={action} className="mt-4">
          <input type="hidden" name="drawId" value={drawId} />
          <SubmitButton
            className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f]"
            loadingText="Realizando sorteio..."
          >
            Sortear e gerar links
          </SubmitButton>
        </form>
      )}

      {state.message && (
        <p
          role={state.links.length ? "status" : "alert"}
          className={`mt-4 text-sm font-semibold ${
            state.links.length ? "text-[#236a64]" : "text-[#8d4235]"
          }`}
        >
          {state.message}
        </p>
      )}

      {state.links.length > 0 && <LinkDistribution links={state.links} />}
      {state.links.length > 0 && <ReopenDrawButton drawId={drawId} />}
    </section>
  );
}
