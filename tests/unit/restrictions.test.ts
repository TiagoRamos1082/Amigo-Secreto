import assert from "node:assert/strict";
import test from "node:test";
import { changeDraft, type DrawDraft } from "../../src/features/draws/domain/draft";
import type { LotteryRestriction } from "../../src/features/lottery/assign";

const draft: DrawDraft = {
  name: "Família",
  status: "draft",
  participants: ["a", "b", "c", "d"].map((id) => ({ id, name: id })),
  restrictions: [],
};

test("adiciona, edita e remove restrições", () => {
  const rule: LotteryRestriction = { participantId: "a", targetId: "b", type: "forbidden" };
  const added = changeDraft(draft, { type: "addRestriction", restriction: rule });
  assert.equal(added.ok, true);
  if (!added.ok) return;
  const edited = changeDraft(added.draft, { type: "editRestriction", index: 0, restriction: { ...rule, type: "fixed" } });
  assert.equal(edited.ok, true);
  if (!edited.ok) return;
  assert.equal(edited.draft.restrictions[0].type, "fixed");
  const removed = changeDraft(edited.draft, { type: "removeRestriction", index: 0 });
  assert.equal(removed.ok, true);
  if (removed.ok) assert.deepEqual(removed.draft.restrictions, []);
});

test("rejeita autorreferência, pessoas ausentes, duplicatas e conflitos fixos", () => {
  const fixed: LotteryRestriction = { participantId: "a", targetId: "b", type: "fixed" };
  const current = { ...draft, restrictions: [fixed] };
  for (const restriction of [
    { participantId: "a", targetId: "a", type: "forbidden" },
    { participantId: "a", targetId: "missing", type: "forbidden" },
    fixed,
    { participantId: "a", targetId: "b", type: "forbidden" },
    { participantId: "a", targetId: "c", type: "fixed" },
    { participantId: "c", targetId: "b", type: "fixed" },
  ] as LotteryRestriction[]) {
    assert.equal(changeDraft(current, { type: "addRestriction", restriction }).ok, false);
  }
});

test("remove regras relacionadas ao participante removido", () => {
  const current: DrawDraft = { ...draft, restrictions: [
    { participantId: "a", targetId: "b", type: "forbidden" },
    { participantId: "c", targetId: "d", type: "fixed" },
  ] };
  const result = changeDraft(current, { type: "remove", id: "b" });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.draft.restrictions, [current.restrictions[1]]);
});
