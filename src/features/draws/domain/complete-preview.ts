import { checkDraft, type DraftCheck } from "./check-draft";
import type { DrawDraft } from "./draft";

type PreviewCompletion =
  | { status: "completed"; draft: DrawDraft }
  | { status: "already_completed" }
  | Exclude<DraftCheck, { status: "ready" }>;

/** Simulates completion in memory. No assignments are stored or returned. */
export function completePreview(draft: DrawDraft, maxSteps?: number): PreviewCompletion {
  if (draft.status === "completed") return { status: "already_completed" };
  const check = checkDraft(draft, maxSteps);
  if (check.status !== "ready") return check;
  return { status: "completed", draft: { ...draft, status: "completed" } };
}
