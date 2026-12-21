"use client";

import { useState, type FormEvent } from "react";
import RestrictionEditor from "./restriction-editor";
import DemoLinkDistribution from "./demo-link-distribution";
import { completePreview } from "../domain/complete-preview";
import { checkDraft, type DraftCheck } from "../domain/check-draft";
import { changeDraft, type DraftChange, type DrawDraft } from "../domain/draft";

const initialDraft: DrawDraft = {
  name: "Amigo secreto da família",
  status: "draft",
  restrictions: [],
  participants: [
    { id: "1", name: "Ana" },
    { id: "2", name: "Bruno" },
    { id: "3", name: "Carla" },
  ],
};

const fieldClass =
  "min-h-11 w-full rounded-xl border border-[#d9c9b8] bg-white px-3 py-2 text-[#183c38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]";
const primaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f] focus-visible:outline-2 focus-visible:outline-offset-2";

export default function DraftEditor({
  startingDraft = initialDraft,
  onDraftChange,
  onBack,
}: {
  startingDraft?: DrawDraft;
  onDraftChange?: (draft: DrawDraft, previous: DrawDraft) => boolean;
  onBack?: () => void;
}) {
  const [draft, setDraft] = useState<DrawDraft>(startingDraft);
  const [drawName, setDrawName] = useState(startingDraft.name);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [check, setCheck] = useState<DraftCheck | null>(null);

  function apply(change: DraftChange, success: string) {
    const result = changeDraft(draft, change);
    if (!result.ok) {
      setNotice({ text: result.message, error: true });
      return false;
    }
    if (onDraftChange && !onDraftChange(result.draft, draft)) {
      setNotice({
        text: "Não foi possível salvar. Volte à lista e abra o sorteio novamente.",
        error: true,
      });
      return false;
    }
    setDraft(result.draft);
    setCheck(null);
    setNotice({ text: success, error: false });
    return true;
  }

  function addParticipant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      apply(
        { type: "add", participant: { id: crypto.randomUUID(), name: newName } },
        "Participante adicionado.",
      )
    ) {
      setNewName("");
    }
  }

  function finishPreview() {
    const result = completePreview(draft);
    if (result.status === "completed") {
      if (onDraftChange && !onDraftChange(result.draft, draft)) {
        setNotice({
          text: "Não foi possível salvar. Volte à lista e abra o sorteio novamente.",
          error: true,
        });
        return;
      }
      setDraft(result.draft);
      setNotice(null);
      setCheck(null);
    } else if (result.status !== "already_completed") {
      setCheck(result);
    }
  }

  function restartPreview() {
    if (onBack) {
      onBack();
      return;
    }
    setDraft(initialDraft);
    setDrawName(initialDraft.name);
    setNewName("");
    setEditingId(null);
    setEditName("");
    setNotice(null);
    setCheck(null);
  }

  if (draft.status === "completed") {
    return (
      <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6">
        <p className="inline-flex rounded-full bg-[#d5e9dd] px-3 py-1 text-sm font-semibold text-[#245b45]">
          Concluído na prévia
        </p>
        <h2 className="mt-4 break-words text-2xl font-bold">{draft.name}</h2>
        <p className="mt-2 text-[#42605b]">
          {draft.participants.length} participantes · {draft.restrictions.length} restrições
        </p>
        <p role="status" className="mt-4 text-[#245b45]">
          Simulação concluída. Os links abaixo são demonstrativos.
        </p>
        <DemoLinkDistribution participants={draft.participants} />
        <button type="button" className={`${primaryClass} mt-5`} onClick={restartPreview}>
          {onBack ? "Voltar aos sorteios" : "Reiniciar prévia"}
        </button>
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6">
        <h2 className="text-xl font-bold">Dados do sorteio</h2>
        <form
          className="mt-5 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (apply({ type: "rename", name: drawName }, "Nome do sorteio atualizado.")) {
              setDrawName(drawName.trim());
            }
          }}
        >
          <label htmlFor="draw-name" className="block text-sm font-semibold">
            Nome do sorteio
          </label>
          <input
            id="draw-name"
            className={fieldClass}
            value={drawName}
            onChange={(event) => setDrawName(event.target.value)}
          />
          <button className={primaryClass} type="submit">
            Salvar nome
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Participantes</h2>
          <span className="rounded-full bg-[#d5e9dd] px-3 py-1 text-sm font-semibold text-[#245b45]">
            {draft.participants.length} de 32
          </span>
        </div>
        <form className="mt-5" onSubmit={addParticipant}>
          <label htmlFor="participant-name" className="mb-2 block text-sm font-semibold">
            Nome do participante
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="participant-name"
              className={fieldClass}
              placeholder="Ex. Maria"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
            <button
              className={primaryClass}
              type="submit"
              disabled={draft.participants.length >= 32}
            >
              Adicionar
            </button>
          </div>
        </form>
        <ul className="mt-5 divide-y divide-[#e6dacc]" aria-label="Participantes">
          {draft.participants.map((participant) => (
            <li key={participant.id} className="py-3">
              {editingId === participant.id ? (
                <form
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (
                      apply(
                        { type: "edit", id: participant.id, name: editName },
                        "Participante atualizado.",
                      )
                    )
                      setEditingId(null);
                  }}
                >
                  <input
                    aria-label="Editar nome do participante"
                    className={fieldClass}
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                  />
                  <button className={primaryClass} type="submit">
                    Salvar
                  </button>
                  <button
                    className="min-h-11 px-3 text-sm font-semibold text-[#42605b]"
                    type="button"
                    onClick={() => setEditingId(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 break-words font-semibold">{participant.name}</span>
                  <div className="flex gap-2">
                    <button
                      className="min-h-11 px-3 text-sm font-semibold text-[#236a64] hover:underline"
                      type="button"
                      onClick={() => {
                        setEditingId(participant.id);
                        setEditName(participant.name);
                        setNotice(null);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      className="min-h-11 px-3 text-sm font-semibold text-[#9d4035] hover:underline"
                      type="button"
                      onClick={() => {
                        if (
                          apply({ type: "remove", id: participant.id }, "Participante removido.") &&
                          editingId === participant.id
                        )
                          setEditingId(null);
                      }}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {draft.participants.length === 0 && (
          <p className="mt-5 text-[#42605b]">Adicione o primeiro participante.</p>
        )}
      </section>
      <div className="lg:col-span-2">
        <RestrictionEditor draft={draft} onChange={apply} />
      </div>
      <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-xl font-bold">Verificar sorteio</h2>
        <p className="mt-2 text-sm text-[#42605b]">
          Confira se os participantes e as regras salvas permitem uma distribuição completa.
        </p>
        <button
          type="button"
          className={`${primaryClass} mt-4`}
          onClick={() => setCheck(checkDraft(draft))}
        >
          Verificar regras
        </button>
        {check?.status === "ready" && (
          <button
            type="button"
            className={`${primaryClass} mt-4 ml-0 sm:ml-3`}
            onClick={finishPreview}
          >
            Concluir simulação
          </button>
        )}
        {check && (
          <div
            role="status"
            className={`mt-4 rounded-xl p-4 text-sm ${check.status === "ready" ? "bg-[#d5e9dd] text-[#245b45]" : "bg-[#fce0d3] text-[#8d4235]"}`}
          >
            {check.status === "ready" &&
              "Tudo certo! Existe uma distribuição válida para estas regras."}
            {check.status === "invalid" && check.message}
            {check.status === "unsatisfiable" &&
              "Estas regras não permitem uma distribuição completa. Revise as restrições."}
            {check.status === "search_limit" &&
              "A verificação atingiu o limite de busca. Tente simplificar as regras e verificar novamente."}
          </div>
        )}
      </section>
      {notice && (
        <p
          role={notice.error ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 lg:col-span-2 ${notice.error ? "bg-[#fce0d3] text-[#8d4235]" : "bg-[#d5e9dd] text-[#245b45]"}`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
