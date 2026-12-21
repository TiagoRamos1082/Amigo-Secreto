import assert from "node:assert/strict";
import test from "node:test";
import { checkDraft } from "../../src/features/draws/domain/check-draft";
import type { DrawDraft } from "../../src/features/draws/domain/draft";

const draft: DrawDraft = {
  name: "Família",
  status: "draft",
  participants: ["a", "b", "c"].map((id) => ({ id, name: id })),
  restrictions: [],
};

test("confirma viabilidade sem retornar os pares", () => {
  assert.deepEqual(checkDraft(draft), { status: "ready" });
});

test("informa entradas inválidas", () => {
  assert.equal(checkDraft({ ...draft, participants: [] }).status, "invalid");
  assert.equal(checkDraft({ ...draft, name: " " }).status, "invalid");
});

test("distingue impossibilidade de limite de busca", () => {
  assert.equal(
    checkDraft({
      ...draft,
      restrictions: [
        { participantId: "a", targetId: "b", type: "forbidden" },
        { participantId: "a", targetId: "c", type: "forbidden" },
      ],
    }).status,
    "unsatisfiable",
  );
  assert.equal(checkDraft(draft, 1).status, "search_limit");
});
