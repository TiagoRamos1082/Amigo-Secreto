"use client";

import { useState, type FormEvent } from "react";
import type { Participant } from "../domain/draft";

export default function PreviewParticipantRow({
  participant,
  onEdit,
  onRemove,
}: {
  participant: Participant;
  onEdit: (name: string) => boolean;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(participant.name);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onEdit(name)) setEditing(false);
  }

  return (
    <li className="py-3">
      {editing ? (
        <form onSubmit={save} className="space-y-2">
          <label
            htmlFor={`edit-participant-${participant.id}`}
            className="block text-sm font-semibold"
          >
            Nome do participante
          </label>
          <input
            id={`edit-participant-${participant.id}`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#d9c9b8] bg-white px-3 py-2"
            autoFocus
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="min-h-11 rounded-full bg-[#236a64] px-4 font-semibold text-white hover:bg-[#19534f]"
            >
              Salvar nome
            </button>
            <button
              type="button"
              className="min-h-11 px-3 font-semibold text-[#236a64] hover:underline"
              onClick={() => setEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0 break-words font-semibold">{participant.name}</span>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={`Editar ${participant.name}`}
              className="min-h-11 px-3 text-sm font-semibold text-[#236a64] hover:underline"
              onClick={() => {
                setName(participant.name);
                setEditing(true);
              }}
            >
              Editar
            </button>
            <button
              type="button"
              aria-label={`Remover ${participant.name}`}
              className="min-h-11 px-3 text-sm font-semibold text-[#9d4035] hover:underline"
              onClick={onRemove}
            >
              Remover
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
