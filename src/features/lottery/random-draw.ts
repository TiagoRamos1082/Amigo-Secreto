import { assignLottery, type LotteryRestriction, type LotteryResult } from "./assign";

type RandomDrawInput = {
  participantIds: readonly string[];
  restrictions: readonly LotteryRestriction[];
  maxSteps?: number;
  maxAttempts?: number;
};

/**
 * Samples complete permutations and accepts only valid ones.
 * With independent uniform random values, each valid assignment is equally likely.
 */
export function drawRandomLottery(
  input: RandomDrawInput,
  random: () => number = Math.random,
): LotteryResult {
  const { participantIds, restrictions, maxAttempts = 10_000 } = input;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) {
    return { status: "invalid", reason: "O limite de tentativas deve ser um inteiro positivo." };
  }

  const feasibility = assignLottery(input);
  if (feasibility.status !== "success") return feasibility;

  const fixed = new Map<string, string>();
  const forbidden = new Map<string, Set<string>>();
  for (const rule of restrictions) {
    if (rule.type === "fixed") fixed.set(rule.participantId, rule.targetId);
    else {
      const targets = forbidden.get(rule.participantId) ?? new Set<string>();
      targets.add(rule.targetId);
      forbidden.set(rule.participantId, targets);
    }
  }

  const fixedTargets = new Set(fixed.values());
  const remaining = participantIds.filter((id) => !fixed.has(id));
  const available = participantIds.filter((id) => !fixedTargets.has(id));

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const targets = [...available];
    for (let index = targets.length - 1; index > 0; index--) {
      const value = random();
      if (!Number.isFinite(value) || value < 0 || value >= 1) {
        return {
          status: "invalid",
          reason: "A fonte aleatória deve retornar valores entre 0 e 1.",
        };
      }
      const other = Math.floor(value * (index + 1));
      [targets[index], targets[other]] = [targets[other], targets[index]];
    }
    if (
      remaining.some((id, index) => id === targets[index] || forbidden.get(id)?.has(targets[index]))
    )
      continue;

    const assignments = new Map(fixed);
    remaining.forEach((id, index) => assignments.set(id, targets[index]));
    return {
      status: "success",
      assignments: participantIds.map((participantId) => ({
        participantId,
        targetId: assignments.get(participantId)!,
      })),
    };
  }

  return { status: "search_limit" };
}
