import { drawRandomLottery } from "../../lottery/random-draw";
import type { DraftCheck } from "./check-draft";
import type { DrawDraft } from "./draft";

type PreviewCompletion =
  | { status: "completed"; draft: DrawDraft }
  | { status: "already_completed" }
  | Exclude<DraftCheck, { status: "ready" }>;

/** Simulates a randomized draw in memory. No assignments are stored or returned. */
export function completePreview(
  draft: DrawDraft,
  maxSteps?: number,
  random: () => number = Math.random,
): PreviewCompletion {
  if (draft.status === "completed") return { status: "already_completed" };
  if (!draft.name.trim()) return { status: "invalid", message: "Informe o nome do sorteio." };
  const result = drawRandomLottery(
    {
      participantIds: draft.participants.map((participant) => participant.id),
      restrictions: draft.restrictions,
      maxSteps,
    },
    random,
  );
  switch (result.status) {
    case "success":
      return { status: "completed", draft: { ...draft, status: "completed" } };
    case "invalid":
      return { status: "invalid", message: result.reason };
    case "unsatisfiable":
      return { status: "unsatisfiable" };
    case "search_limit":
      return { status: "search_limit" };
  }
}
