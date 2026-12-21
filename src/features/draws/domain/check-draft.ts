import { assignLottery } from "../../lottery/assign";
import type { DrawDraft } from "./draft";

export type DraftCheck =
  | { status: "ready" }
  | { status: "invalid"; message: string }
  | { status: "unsatisfiable" }
  | { status: "search_limit" };

/** Checks feasibility without returning the individual assignments. */
export function checkDraft(draft: DrawDraft, maxSteps?: number): DraftCheck {
  if (!draft.name.trim()) return { status: "invalid", message: "Informe o nome do sorteio." };
  const result = assignLottery({
    participantIds: draft.participants.map((p) => p.id),
    restrictions: draft.restrictions,
    maxSteps,
  });
  switch (result.status) {
    case "success":
      return { status: "ready" };
    case "invalid":
      return { status: "invalid", message: result.reason };
    case "unsatisfiable":
      return { status: "unsatisfiable" };
    case "search_limit":
      return { status: "search_limit" };
  }
}
