"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDemoLinks, makeDemoLinks } from "../domain/demo-links";
import type { Participant } from "../domain/draft";

export default function DemoLinkDistribution({
  participants,
}: {
  participants: readonly Participant[];
}) {
  const links = makeDemoLinks(participants);
  const [feedback, setFeedback] = useState("");
  const [manualCopy, setManualCopy] = useState("");

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy("");
      setFeedback("Copiado para a área de transferência.");
    } catch {
      setManualCopy(text);
      setFeedback("Selecione e copie o texto abaixo.");
    }
  }

  return (
    <section className="mt-6 border-t border-[#e6dacc] pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">Distribuição de links</h3>
          <p className="mt-2 max-w-xl text-sm text-[#42605b]">
            Entregue cada link somente ao participante correspondente. Os endereços abaixo são
            exemplos e não abrem resultados.
          </p>
        </div>
        <button
          type="button"
          className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f]"
          onClick={() => copy(formatDemoLinks(links))}
        >
          Copiar todos
        </button>
      </div>
      <ul aria-label="Links de exemplo" className="mt-4 divide-y divide-[#e6dacc]">
        {links.map((link) => (
          <li key={link.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="break-words font-semibold">{link.name}</p>
              <p className="break-all text-sm text-[#42605b]">{link.url}</p>
            </div>
            <button
              type="button"
              aria-label={`Copiar link de ${link.name}`}
              className="min-h-11 rounded-full border border-[#236a64] px-4 text-sm font-semibold text-[#236a64] hover:bg-[#d5e9dd]"
              onClick={() => copy(link.url)}
            >
              Copiar link
            </button>
          </li>
        ))}
      </ul>
      <Link
        href="/preview/resultado"
        className="mt-3 inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
      >
        Ver exemplo da tela do participante
      </Link>
      {feedback && (
        <p role="status" className="mt-3 text-sm font-semibold text-[#236a64]">
          {feedback}
        </p>
      )}
      {manualCopy && (
        <textarea
          aria-label="Texto para copiar manualmente"
          className="mt-3 min-h-24 w-full rounded-xl border border-[#d9c9b8] bg-white p-3 text-sm"
          value={manualCopy}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </section>
  );
}
