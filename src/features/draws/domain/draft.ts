import type { LotteryRestriction } from "../../lottery/assign";

export type Participant = { id: string; name: string };
export type DrawDraft = {
  name: string;
  status: "draft" | "completed";
  participants: readonly Participant[];
  restrictions: readonly LotteryRestriction[];
};

export type DraftChange =
  | { type: "rename"; name: string }
  | { type: "add"; participant: Participant }
  | { type: "edit"; id: string; name: string }
  | { type: "remove"; id: string }
  | { type: "addRestriction"; restriction: LotteryRestriction }
  | { type: "editRestriction"; index: number; restriction: LotteryRestriction }
  | { type: "removeRestriction"; index: number }
  | { type: "saveReciprocalRestriction"; restriction: LotteryRestriction; index?: number };

export type DraftResult = { ok: true; draft: DrawDraft } | { ok: false; message: string };

export function changeDraft(draft: DrawDraft, change: DraftChange): DraftResult {
  if (draft.status !== "draft") {
    return { ok: false, message: "Um sorteio concluído não pode ser alterado." };
  }

  if (change.type === "saveReciprocalRestriction") {
    if (change.restriction.type !== "forbidden") {
      return {
        ok: false,
        message: "A opção de sentido inverso está disponível apenas para proibições.",
      };
    }
    const first = changeDraft(
      draft,
      change.index === undefined
        ? { type: "addRestriction", restriction: change.restriction }
        : { type: "editRestriction", index: change.index, restriction: change.restriction },
    );
    if (!first.ok) return first;
    const inverse: LotteryRestriction = {
      type: "forbidden",
      participantId: change.restriction.targetId,
      targetId: change.restriction.participantId,
    };
    if (
      first.draft.restrictions.some(
        (r) =>
          r.type === inverse.type &&
          r.participantId === inverse.participantId &&
          r.targetId === inverse.targetId,
      )
    )
      return first;
    return changeDraft(first.draft, { type: "addRestriction", restriction: inverse });
  }

  if (
    change.type === "addRestriction" ||
    change.type === "editRestriction" ||
    change.type === "removeRestriction"
  ) {
    if (
      change.type !== "addRestriction" &&
      (!Number.isInteger(change.index) || !draft.restrictions[change.index])
    ) {
      return { ok: false, message: "Restrição não encontrada." };
    }
    if (change.type === "removeRestriction") {
      return {
        ok: true,
        draft: { ...draft, restrictions: draft.restrictions.filter((_, i) => i !== change.index) },
      };
    }
    const rule = change.restriction;
    const participantIds = new Set(draft.participants.map((p) => p.id));
    if (
      !participantIds.has(rule.participantId) ||
      !participantIds.has(rule.targetId) ||
      rule.participantId === rule.targetId
    ) {
      return { ok: false, message: "Escolha dois participantes diferentes do sorteio." };
    }
    const others = draft.restrictions.filter(
      (_, i) => change.type !== "editRestriction" || i !== change.index,
    );
    for (const other of others) {
      const samePair =
        other.participantId === rule.participantId && other.targetId === rule.targetId;
      if (samePair && other.type === rule.type) {
        return { ok: false, message: "Esta restrição já existe." };
      }
      if (
        (samePair && other.type !== rule.type) ||
        (other.type === "fixed" &&
          rule.type === "fixed" &&
          (other.participantId === rule.participantId || other.targetId === rule.targetId))
      ) {
        return { ok: false, message: "Esta restrição conflita com uma atribuição existente." };
      }
    }
    const restrictions =
      change.type === "addRestriction"
        ? [...draft.restrictions, rule]
        : draft.restrictions.map((r, i) => (i === change.index ? rule : r));
    return { ok: true, draft: { ...draft, restrictions } };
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
    if (
      !change.participant.id.trim() ||
      draft.participants.some((p) => p.id === change.participant.id)
    ) {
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
    return {
      ok: true,
      draft: {
        ...draft,
        participants: draft.participants.filter((p) => p.id !== change.id),
        restrictions: draft.restrictions.filter(
          (r) => r.participantId !== change.id && r.targetId !== change.id,
        ),
      },
    };
  }

  const name = change.name.trim();
  if (!name) return { ok: false, message: "Informe o nome do participante." };
  return {
    ok: true,
    draft: {
      ...draft,
      participants: draft.participants.map((p) => (p.id === change.id ? { ...p, name } : p)),
    },
  };
}
