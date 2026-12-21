import assert from "node:assert/strict";
import test from "node:test";
import { completePreview } from "../../src/features/draws/domain/complete-preview";
import type { DrawDraft } from "../../src/features/draws/domain/draft";

const draft: DrawDraft = {
  name: "Família",
  status: "draft",
  participants: [
    { id: "a", name: "Ana" },
    { id: "b", name: "Bruno" },
  ],
  restrictions: [],
};

test("conclui a simulação válida sem alterar a entrada ou retornar pares", () => {
  const result = completePreview(draft);
  assert.equal(result.status, "completed");
  if (result.status === "completed") assert.equal(result.draft.status, "completed");
  assert.equal(draft.status, "draft");
});

test("não conclui uma simulação impossível ou com busca limitada", () => {
  assert.equal(
    completePreview({
      ...draft,
      restrictions: [{ participantId: "a", targetId: "b", type: "forbidden" }],
    }).status,
    "unsatisfiable",
  );
  assert.equal(completePreview(draft, 1).status, "search_limit");
  assert.equal(completePreview({ ...draft, participants: [] }).status, "invalid");
});

test("não conclui novamente uma prévia concluída", () => {
  assert.equal(completePreview({ ...draft, status: "completed" }).status, "already_completed");
});
