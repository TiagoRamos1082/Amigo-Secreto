import assert from "node:assert/strict";
import test from "node:test";
import { changeDraft, type DrawDraft } from "../../src/features/draws/domain/draft";

const initial: DrawDraft = { name: "Família", status: "draft", participants: [], restrictions: [] };

test("adiciona nomes repetidos com identificadores diferentes sem alterar a entrada", () => {
  const first = changeDraft(initial, { type: "add", participant: { id: "1", name: " Ana " } });
  assert.equal(first.ok, true);
  if (!first.ok) return;
  const second = changeDraft(first.draft, { type: "add", participant: { id: "2", name: "Ana" } });
  assert.equal(second.ok, true);
  if (!second.ok) return;
  assert.deepEqual(second.draft.participants, [
    { id: "1", name: "Ana" },
    { id: "2", name: "Ana" },
  ]);
  assert.equal(initial.participants.length, 0);
});

test("valida nomes, identificadores e limite de participantes", () => {
  assert.equal(changeDraft(initial, { type: "rename", name: " " }).ok, false);
  assert.equal(
    changeDraft(initial, { type: "add", participant: { id: "1", name: " " } }).ok,
    false,
  );
  const full: DrawDraft = {
    ...initial,
    participants: Array.from({ length: 32 }, (_, i) => ({ id: String(i), name: "Ana" })),
  };
  assert.equal(
    changeDraft(full, { type: "add", participant: { id: "33", name: "Bia" } }).ok,
    false,
  );
  assert.equal(changeDraft(full, { type: "add", participant: { id: "1", name: "Bia" } }).ok, false);
});

test("edita e remove pelo identificador", () => {
  const draft: DrawDraft = {
    ...initial,
    participants: [
      { id: "1", name: "Ana" },
      { id: "2", name: "Ana" },
    ],
  };
  const edited = changeDraft(draft, { type: "edit", id: "2", name: " Bia " });
  assert.equal(edited.ok, true);
  if (!edited.ok) return;
  assert.equal(edited.draft.participants[1].name, "Bia");
  const removed = changeDraft(edited.draft, { type: "remove", id: "1" });
  assert.equal(removed.ok, true);
  if (removed.ok) assert.deepEqual(removed.draft.participants, [{ id: "2", name: "Bia" }]);
  assert.equal(changeDraft(draft, { type: "remove", id: "missing" }).ok, false);
});

test("impede alterações após conclusão", () => {
  assert.equal(
    changeDraft({ ...initial, status: "completed" }, { type: "rename", name: "Outro" }).ok,
    false,
  );
});

test("renomear preserva as restrições associadas ao participante", () => {
  const draft: DrawDraft = {
    ...initial,
    participants: [
      { id: "1", name: "Ana" },
      { id: "2", name: "Bruno" },
    ],
    restrictions: [{ type: "forbidden", participantId: "1", targetId: "2" }],
  };
  const result = changeDraft(draft, { type: "edit", id: "1", name: " Ana Maria " });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.draft.participants[0].name, "Ana Maria");
  assert.deepEqual(result.draft.restrictions, draft.restrictions);
  assert.equal(draft.participants[0].name, "Ana");
  assert.equal(changeDraft(draft, { type: "edit", id: "1", name: " " }).ok, false);
});
