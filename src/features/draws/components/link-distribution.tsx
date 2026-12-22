"use client";

import { useEffect, useRef, useState } from "react";
import { formatDemoLinks, type DemoLink } from "../domain/demo-links";

export default function LinkDistribution({
  links,
  demo = false,
}: {
  links: readonly DemoLink[];
  demo?: boolean;
}) {
  const [feedback, setFeedback] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const [copiedButton, setCopiedButton] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  async function copy(text: string, button: string) {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setCopiedButton(null);
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy("");
      setCopiedButton(button);
      setFeedback("Copiado para a área de transferência.");
      resetTimer.current = setTimeout(() => setCopiedButton(null), 1800);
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
            Entregue cada link somente ao participante correspondente.
            {demo && " Os endereços abaixo são exemplos e não abrem resultados."}
          </p>
        </div>
        <button
          type="button"
          className="distribution-action min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f]"
          onClick={() => copy(formatDemoLinks(links), "all")}
        >
          {copiedButton === "all" ? "✓ Copiado" : "Copiar todos"}
        </button>
      </div>
      <ul
        aria-label={demo ? "Links de exemplo" : "Links individuais"}
        className="mt-4 divide-y divide-[#e6dacc]"
      >
        {links.map((link) => (
          <li key={link.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
            <div className="min-w-0">
              <p className="break-words font-semibold">{link.name}</p>
              <p className="break-all text-sm text-[#42605b]">{link.url}</p>
            </div>
            <button
              type="button"
              aria-label={`Copiar link de ${link.name}`}
              className="distribution-action min-h-11 min-w-28 whitespace-nowrap rounded-full border border-[#236a64] px-4 text-sm font-semibold text-[#236a64] hover:bg-[#d5e9dd]"
              onClick={() => copy(link.url, `link:${link.id}`)}
            >
              {copiedButton === `link:${link.id}` ? "✓ Copiado" : "Copiar link"}
            </button>
          </li>
        ))}
      </ul>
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
