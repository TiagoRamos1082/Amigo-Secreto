import assert from "node:assert/strict";
import test from "node:test";
import { drawRandomLottery } from "../../src/features/lottery/random-draw";

test("varia a ordem da busca sem alterar a entrada", () => {
  const ids = ["a", "b", "c", "d"];
  const first = drawRandomLottery({ participantIds: ids, restrictions: [] }, () => 0);
  const second = drawRandomLottery({ participantIds: ids, restrictions: [] }, () => 0.999);
  assert.equal(first.status, "success");
  assert.equal(second.status, "success");
  if (first.status === "success" && second.status === "success") {
    const mapping = (result: typeof first) => Object.fromEntries(result.assignments.map((a) => [a.participantId, a.targetId]));
    assert.notDeepEqual(mapping(first), mapping(second));
  }
  assert.deepEqual(ids, ["a", "b", "c", "d"]);
});

test("mantém as restrições em diferentes ordens", () => {
  const ids = ["a", "b", "c", "d", "e"];
  for (let i = 0; i < 20; i++) {
    const result = drawRandomLottery({
      participantIds: ids,
      restrictions: [
        { participantId: "a", targetId: "b", type: "fixed" },
        { participantId: "c", targetId: "d", type: "forbidden" },
      ],
    }, () => i / 20);
    assert.equal(result.status, "success");
    if (result.status !== "success") continue;
    assert.equal(new Set(result.assignments.map((a) => a.targetId)).size, ids.length);
    assert.equal(result.assignments.find((a) => a.participantId === "a")?.targetId, "b");
    assert.notEqual(result.assignments.find((a) => a.participantId === "c")?.targetId, "d");
    for (const assignment of result.assignments) assert.notEqual(assignment.participantId, assignment.targetId);
  }
});

test("informa fonte aleatória inválida e limite de busca", () => {
  assert.equal(drawRandomLottery({ participantIds: ["a", "b"], restrictions: [] }, () => 1).status, "invalid");
  assert.equal(drawRandomLottery({ participantIds: ["a", "b"], restrictions: [], maxSteps: 1 }, () => 0).status, "search_limit");
});
