export type Participant = { id: string; name: string };
export type DrawDraft = {
  name: string;
  status: "draft" | "completed";
  participants: readonly Participant[];
};

export type DraftChange =
  | { type: "rename"; name: string }
  | { type: "add"; participant: Participant }
  | { type: "edit"; id: string; name: string }
  | { type: "remove"; id: string };

export type DraftResult =
  | { ok: true; draft: DrawDraft }
  | { ok: false; message: string };

export function changeDraft(draft: DrawDraft, change: DraftChange): DraftResult {
  if (draft.status !== "draft") {
    return { ok: false, message: "Um sorteio concluído não pode ser alterado." };
  }

  if (change.type === "rename") {
    const name = change.name.trim();
    return name
      ? { ok: true, draft: { ...draft, name } }
      : { ok: false, message: "Informe o nome do sorteio." };
  }

  if (change.type === "add") {
    const name = change.participant.name.trim();
    if (!name) return { ok: false, message: "Informe o nome do participante." };
    if (!change.participant.id.trim() || draft.participants.some((p) => p.id === change.participant.id)) {
      return { ok: false, message: "O identificador do participante deve ser único." };
    }
    if (draft.participants.length >= 32) {
      return { ok: false, message: "O sorteio aceita até 32 participantes." };
    }
    return {
      ok: true,
      draft: { ...draft, participants: [...draft.participants, { ...change.participant, name }] },
    };
  }

  if (!draft.participants.some((p) => p.id === change.id)) {
    return { ok: false, message: "Participante não encontrado." };
  }

  if (change.type === "remove") {
    return { ok: true, draft: { ...draft, participants: draft.participants.filter((p) => p.id !== change.id) } };
  }

  const name = change.name.trim();
  if (!name) return { ok: false, message: "Informe o nome do participante." };
  return {
    ok: true,
    draft: {
      ...draft,
      participants: draft.participants.map((p) => p.id === change.id ? { ...p, name } : p),
    },
  };
}
