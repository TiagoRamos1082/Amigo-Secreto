"use client";

import { useState } from "react";

const input = "min-h-11 min-w-0 rounded-xl border border-[#d9c9b8] bg-white px-3";

export default function RestrictionFields({
  participants,
}: {
  participants: readonly { id: string; name: string }[];
}) {
  const [type, setType] = useState("forbidden");

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Participante" name="participant" required className={input}>
          <option value="">Participante</option>
          {participants.map((participant) => (
            <option key={participant.id} value={participant.id}>
              {participant.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Regra"
          name="type"
          className={input}
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="forbidden">Não pode tirar</option>
          <option value="fixed">Deve tirar</option>
        </select>
        <select aria-label="Destinatário" name="target" required className={input}>
          <option value="">Destinatário</option>
          {participants.map((participant) => (
            <option key={participant.id} value={participant.id}>
              {participant.name}
            </option>
          ))}
        </select>
      </div>
      {type === "forbidden" && (
        <label className="flex min-h-11 items-center gap-3 rounded-xl bg-[#fff8ed] px-3 py-2 text-sm font-semibold">
          <input type="checkbox" name="reciprocal" className="size-5 accent-[#236a64]" />
          Aplicar para ambas as partes?
        </label>
      )}
    </>
  );
}
