"use client";

import { useState, type FormEvent } from "react";
import type { LotteryRestriction } from "../../lottery/assign";
import type { DraftChange, DrawDraft } from "../domain/draft";

const selectClass =
  "min-h-11 w-full rounded-xl border border-[#d9c9b8] bg-white px-3 py-2 text-[#183c38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]";
const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f] disabled:opacity-50";

export default function RestrictionEditor({
  draft,
  onChange,
}: {
  draft: DrawDraft;
  onChange: (change: DraftChange, success: string) => boolean;
}) {
  const [participantId, setParticipantId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [type, setType] = useState<LotteryRestriction["type"]>("forbidden");
  const [reciprocal, setReciprocal] = useState(false);
  const [editing, setEditing] = useState<LotteryRestriction | null>(null);
  const editingIndex = editing ? draft.restrictions.indexOf(editing) : -1;

  function reset() {
    setParticipantId("");
    setTargetId("");
    setType("forbidden");
    setReciprocal(false);
    setEditing(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const restriction = { participantId, targetId, type };
    const applyInverse = type === "forbidden" && reciprocal;
    const change: DraftChange = applyInverse
      ? {
          type: "saveReciprocalRestriction",
          restriction,
          index: editingIndex >= 0 ? editingIndex : undefined,
        }
      : editingIndex >= 0
        ? { type: "editRestriction", index: editingIndex, restriction }
        : { type: "addRestriction", restriction };
    const message = applyInverse
      ? "Proibição aplicada nos dois sentidos."
      : editingIndex >= 0
        ? "Restrição atualizada."
        : "Restrição adicionada.";
    if (onChange(change, message)) reset();
  }

  function nameOf(id: string) {
    const index = draft.participants.findIndex((p) => p.id === id);
    return index < 0 ? "Participante" : `${draft.participants[index].name} (${index + 1})`;
  }

  return (
    <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6">
      <h2 className="text-xl font-bold">Restrições opcionais</h2>
      <p className="mt-2 text-sm text-[#42605b]">
        Escolha quem não pode tirar alguém ou defina um par fixo.
      </p>
      <form className="mt-5" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-2 text-sm font-semibold">
            <span>Participante</span>
            <select
              className={selectClass}
              value={draft.participants.some((p) => p.id === participantId) ? participantId : ""}
              onChange={(e) => setParticipantId(e.target.value)}
              required
            >
              <option value="">Selecione</option>
              {draft.participants.map((p, i) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({i + 1})
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-semibold">
            <span>Regra</span>
            <select
              className={selectClass}
              value={type}
              onChange={(e) => {
                setType(e.target.value as LotteryRestriction["type"]);
                setReciprocal(false);
              }}
            >
              <option value="forbidden">Não pode tirar</option>
              <option value="fixed">Deve tirar</option>
            </select>
          </label>
          <label className="space-y-2 text-sm font-semibold">
            <span>Destinatário</span>
            <select
              className={selectClass}
              value={draft.participants.some((p) => p.id === targetId) ? targetId : ""}
              onChange={(e) => setTargetId(e.target.value)}
              required
            >
              <option value="">Selecione</option>
              {draft.participants.map((p, i) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({i + 1})
                </option>
              ))}
            </select>
          </label>
        </div>
        {type === "forbidden" && (
          <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-[#fff8ed] px-3 py-3">
            <input
              type="checkbox"
              checked={reciprocal}
              onChange={(e) => setReciprocal(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-[#236a64]"
            />
            <span>
              <span className="block text-sm font-semibold">Aplicar também no sentido inverso</span>
              <span className="mt-1 block text-sm text-[#42605b]">
                Os dois participantes ficam impedidos de tirar um ao outro.
              </span>
            </span>
          </label>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className={buttonClass} disabled={draft.participants.length < 2}>
            {editingIndex >= 0 ? "Salvar restrição" : "Adicionar restrição"}
          </button>
          {editingIndex >= 0 && (
            <button
              type="button"
              className="min-h-11 px-3 font-semibold text-[#42605b]"
              onClick={reset}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      {draft.restrictions.length === 0 ? (
        <p className="mt-5 text-sm text-[#42605b]">Nenhuma restrição adicionada.</p>
      ) : (
        <ul aria-label="Restrições" className="mt-5 divide-y divide-[#e6dacc]">
          {draft.restrictions.map((rule, index) => (
            <li
              key={`${rule.participantId}-${rule.type}-${rule.targetId}`}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <span className="text-sm">
                {nameOf(rule.participantId)}{" "}
                <strong>{rule.type === "fixed" ? "deve tirar" : "não pode tirar"}</strong>{" "}
                {nameOf(rule.targetId)}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="min-h-11 px-3 text-sm font-semibold text-[#236a64] hover:underline"
                  onClick={() => {
                    setEditing(rule);
                    setParticipantId(rule.participantId);
                    setTargetId(rule.targetId);
                    setType(rule.type);
                    setReciprocal(false);
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="min-h-11 px-3 text-sm font-semibold text-[#9d4035] hover:underline"
                  onClick={() => {
                    if (
                      onChange({ type: "removeRestriction", index }, "Restrição removida.") &&
                      editing === rule
                    )
                      reset();
                  }}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
