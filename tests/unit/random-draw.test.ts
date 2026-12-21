import assert from "node:assert/strict";
import test from "node:test";
import { drawRandomLottery } from "../../src/features/lottery/random-draw";

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test("enumera as permutações de três pessoas sem favorecer uma solução válida", () => {
  const outcomes = new Map<string, number>();
  for (let first = 0; first < 3; first++) {
    for (let second = 0; second < 2; second++) {
      const values = [(first + 0.5) / 3, (second + 0.5) / 2];
      const result = drawRandomLottery(
        { participantIds: ["a", "b", "c"], restrictions: [], maxAttempts: 1 },
        () => values.shift()!,
      );
      if (result.status === "success") {
        const key = result.assignments.map((a) => a.targetId).join("");
        outcomes.set(key, (outcomes.get(key) ?? 0) + 1);
      } else assert.equal(result.status, "search_limit");
    }
  }
  assert.deepEqual([...outcomes.values()].sort(), [1, 1]);
});

test("respeita restrições em diferentes sorteios sem alterar a entrada", () => {
  const ids = ["a", "b", "c", "d", "e"];
  const random = seededRandom(42);
  for (let i = 0; i < 50; i++) {
    const result = drawRandomLottery(
      {
        participantIds: ids,
        restrictions: [
          { participantId: "a", targetId: "b", type: "fixed" },
          { participantId: "c", targetId: "d", type: "forbidden" },
        ],
      },
      random,
    );
    assert.equal(result.status, "success");
    if (result.status !== "success") continue;
    assert.equal(new Set(result.assignments.map((a) => a.targetId)).size, ids.length);
    assert.equal(result.assignments.find((a) => a.participantId === "a")?.targetId, "b");
    assert.notEqual(result.assignments.find((a) => a.participantId === "c")?.targetId, "d");
    for (const assignment of result.assignments)
      assert.notEqual(assignment.participantId, assignment.targetId);
  }
  assert.deepEqual(ids, ["a", "b", "c", "d", "e"]);
});

test("distingue limite, entrada inválida e ausência de solução", () => {
  assert.equal(
    drawRandomLottery({ participantIds: ["a", "b"], restrictions: [] }, () => 1).status,
    "invalid",
  );
  assert.equal(
    drawRandomLottery({ participantIds: ["a", "b"], restrictions: [], maxSteps: 1 }).status,
    "search_limit",
  );
  assert.equal(
    drawRandomLottery({ participantIds: ["a", "b"], restrictions: [], maxAttempts: 0 }).status,
    "invalid",
  );
  assert.equal(
    drawRandomLottery({
      participantIds: ["a", "b"],
      restrictions: [{ participantId: "a", targetId: "b", type: "forbidden" }],
    }).status,
    "unsatisfiable",
  );
  assert.equal(
    drawRandomLottery({ participantIds: ["a", "b"], restrictions: [], maxAttempts: 2 }, () => 0.99)
      .status,
    "search_limit",
  );
});

test("respeita atribuições fixas mesmo quando todos os destinos estão definidos", () => {
  const result = drawRandomLottery(
    {
      participantIds: ["a", "b"],
      restrictions: [
        { participantId: "a", targetId: "b", type: "fixed" },
        { participantId: "b", targetId: "a", type: "fixed" },
      ],
    },
    () => {
      throw new Error("Não há destinos livres.");
    },
  );
  assert.equal(result.status, "success");
});
