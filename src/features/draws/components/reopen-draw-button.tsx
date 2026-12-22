"use client";

import { reopenDraw } from "../data/actions";
import HoldReopenButton from "./hold-reopen-button";

export default function ReopenDrawButton({ drawId }: { drawId: string }) {
  return (
    <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5">
      <h2 className="text-xl font-bold">Refazer sorteio</h2>
      <p className="mt-2 text-sm text-[#42605b]">
        Volte à preparação com os mesmos participantes e regras. Os links anteriores deixarão de
        funcionar.
      </p>
      <div className="mt-4">
        <HoldReopenButton action={reopenDraw.bind(null, drawId)} />
      </div>
    </section>
  );
}
