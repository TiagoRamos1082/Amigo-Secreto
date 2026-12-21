export type LotteryRestriction = {
  participantId: string;
  targetId: string;
  type: "forbidden" | "fixed";
};

export type LotteryResult =
  | { status: "success"; assignments: { participantId: string; targetId: string }[] }
  | { status: "invalid"; reason: string }
  | { status: "unsatisfiable" }
  | { status: "search_limit" };

type LotteryInput = {
  participantIds: readonly string[];
  restrictions: readonly LotteryRestriction[];
  maxSteps?: number;
};

/**
 * Finds a complete assignment using the supplied participant order to break ties.
 * The caller can shuffle that order before calling to vary the result.
 */
export function assignLottery({
  participantIds,
  restrictions,
  maxSteps = 100_000,
}: LotteryInput): LotteryResult {
  if (participantIds.length < 2 || participantIds.length > 32) {
    return { status: "invalid", reason: "O sorteio precisa de 2 a 32 participantes." };
  }
  const ids = new Set(participantIds);
  if (ids.size !== participantIds.length || participantIds.some((id) => !id.trim())) {
    return { status: "invalid", reason: "Os identificadores devem ser únicos e preenchidos." };
  }
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1) {
    return { status: "invalid", reason: "O limite de busca deve ser um inteiro positivo." };
  }

  const forbidden = new Map<string, Set<string>>();
  const fixed = new Map<string, string>();
  const fixedTargets = new Map<string, string>();
  for (const rule of restrictions) {
    const { participantId, targetId, type } = rule;
    if (!ids.has(participantId) || !ids.has(targetId) || participantId === targetId) {
      return {
        status: "invalid",
        reason: "A restrição deve relacionar dois participantes distintos do sorteio.",
      };
    }
    if (type === "forbidden") {
      const targets = forbidden.get(participantId) ?? new Set<string>();
      targets.add(targetId);
      forbidden.set(participantId, targets);
    } else if (type === "fixed") {
      if (
        (fixed.has(participantId) && fixed.get(participantId) !== targetId) ||
        (fixedTargets.has(targetId) && fixedTargets.get(targetId) !== participantId)
      ) {
        return { status: "invalid", reason: "Existem atribuições fixas conflitantes." };
      }
      fixed.set(participantId, targetId);
      fixedTargets.set(targetId, participantId);
    } else {
      return { status: "invalid", reason: "Tipo de restrição inválido." };
    }
  }

  const allowed = new Map(
    participantIds.map((id) => [
      id,
      participantIds.filter(
        (target) =>
          target !== id &&
          !forbidden.get(id)?.has(target) &&
          (!fixed.has(id) || fixed.get(id) === target) &&
          (!fixedTargets.has(target) || fixedTargets.get(target) === id),
      ),
    ]),
  );
  const assignments = new Map<string, string>();
  const used = new Set<string>();
  let steps = 0;

  function search(): "found" | "none" | "limit" {
    if (assignments.size === participantIds.length) return "found";

    let next: string | undefined;
    let options: string[] = [];
    for (const id of participantIds) {
      if (assignments.has(id)) continue;
      const available = allowed.get(id)!.filter((target) => !used.has(target));
      if (available.length === 0) return "none";
      if (next === undefined || available.length < options.length) {
        next = id;
        options = available;
      }
    }

    for (const target of options) {
      if (steps >= maxSteps) return "limit";
      steps++;
      assignments.set(next!, target);
      used.add(target);
      const result = search();
      if (result === "found") return result;
      assignments.delete(next!);
      used.delete(target);
      if (result === "limit") return result;
    }
    return "none";
  }

  const result = search();
  if (result === "limit") return { status: "search_limit" };
  if (result === "none") return { status: "unsatisfiable" };
  return {
    status: "success",
    assignments: participantIds.map((participantId) => ({
      participantId,
      targetId: assignments.get(participantId)!,
    })),
  };
}
