import assert from "node:assert/strict";
import test from "node:test";
import { assignLottery, type LotteryRestriction } from "../../src/features/lottery/assign";

function assertValid(ids: string[], restrictions: LotteryRestriction[]) {
  const result = assignLottery({ participantIds: ids, restrictions });
  assert.equal(result.status, "success");
  if (result.status !== "success") return;
  assert.equal(result.assignments.length, ids.length);
  assert.deepEqual(new Set(result.assignments.map((a) => a.participantId)), new Set(ids));
  assert.deepEqual(new Set(result.assignments.map((a) => a.targetId)), new Set(ids));
  for (const assignment of result.assignments) {
    assert.notEqual(assignment.participantId, assignment.targetId);
  }
  for (const rule of restrictions) {
    const target: string | undefined = result.assignments.find(
      (a) => a.participantId === rule.participantId,
    )?.targetId;
    if (rule.type === "fixed") assert.equal(target, rule.targetId);
    else assert.notEqual(target, rule.targetId);
  }
}

test("sorteia de 2 a 32 participantes sem autorreferência", () => {
  for (let count = 2; count <= 32; count++) {
    assertValid(
      Array.from({ length: count }, (_, i) => String(i)),
      [],
    );
  }
});

test("respeita proibições e atribuições fixas simultaneamente", () => {
  assertValid(
    ["a", "b", "c", "d"],
    [
      { participantId: "a", targetId: "b", type: "fixed" },
      { participantId: "b", targetId: "a", type: "forbidden" },
      { participantId: "c", targetId: "d", type: "forbidden" },
    ],
  );
});

test("rejeita entradas inválidas e atribuições fixas conflitantes", () => {
  assert.equal(assignLottery({ participantIds: ["a"], restrictions: [] }).status, "invalid");
  assert.equal(assignLottery({ participantIds: ["a", "a"], restrictions: [] }).status, "invalid");
  assert.equal(
    assignLottery({
      participantIds: ["a", "b"],
      restrictions: [{ participantId: "a", targetId: "a", type: "forbidden" }],
    }).status,
    "invalid",
  );
  assert.equal(
    assignLottery({
      participantIds: ["a", "b", "c"],
      restrictions: [
        { participantId: "a", targetId: "c", type: "fixed" },
        { participantId: "b", targetId: "c", type: "fixed" },
      ],
    }).status,
    "invalid",
  );
  assert.equal(
    assignLottery({
      participantIds: ["a", "b"],
      restrictions: [{ participantId: "a", targetId: "missing", type: "fixed" }],
    }).status,
    "invalid",
  );
});

test("distingue ausência de solução e limite de busca", () => {
  assert.equal(
    assignLottery({
      participantIds: ["a", "b"],
      restrictions: [{ participantId: "a", targetId: "b", type: "forbidden" }],
    }).status,
    "unsatisfiable",
  );
  assert.equal(
    assignLottery({ participantIds: ["a", "b", "c"], restrictions: [], maxSteps: 1 }).status,
    "search_limit",
  );
});

test("detecta conflito entre proibição e atribuição fixa", () => {
  assert.equal(
    assignLottery({
      participantIds: ["a", "b", "c"],
      restrictions: [
        { participantId: "a", targetId: "b", type: "fixed" },
        { participantId: "a", targetId: "b", type: "forbidden" },
      ],
    }).status,
    "unsatisfiable",
  );
});

test("confere todas as combinações de proibições para quatro participantes", () => {
  const ids = ["a", "b", "c", "d"];
  const edges = ids.flatMap((participantId) =>
    ids
      .filter((targetId) => targetId !== participantId)
      .map((targetId): LotteryRestriction => ({ participantId, targetId, type: "forbidden" })),
  );
  function possible(rules: LotteryRestriction[], index = 0, used = new Set<string>()): boolean {
    if (index === ids.length) return true;
    return ids.some((target) => {
      if (
        target === ids[index] ||
        used.has(target) ||
        rules.some((r) => r.participantId === ids[index] && r.targetId === target)
      )
        return false;
      const next = new Set(used);
      next.add(target);
      return possible(rules, index + 1, next);
    });
  }
  for (let mask = 0; mask < 2 ** edges.length; mask++) {
    const rules = edges.filter((_, index) => (mask & (1 << index)) !== 0);
    const result = assignLottery({ participantIds: ids, restrictions: rules });
    assert.equal(
      result.status,
      possible(rules) ? "success" : "unsatisfiable",
      `combinação ${mask}`,
    );
    if (result.status === "success") assertValid(ids, rules);
  }
});
