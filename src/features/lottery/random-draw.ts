import { assignLottery, type LotteryRestriction, type LotteryResult } from "./assign";

type RandomDrawInput = {
  participantIds: readonly string[];
  restrictions: readonly LotteryRestriction[];
  maxSteps?: number;
};

/**
 * Shuffles the search order for a recreational draw.
 * The first valid assignment found is returned, so valid outcomes are not
 * necessarily equally likely when restrictions are present.
 */
export function drawRandomLottery(
  input: RandomDrawInput,
  random: () => number = Math.random,
): LotteryResult {
  const ids = [...input.participantIds];
  for (let index = ids.length - 1; index > 0; index--) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      return { status: "invalid", reason: "A fonte aleatória deve retornar valores entre 0 e 1." };
    }
    const other = Math.floor(value * (index + 1));
    [ids[index], ids[other]] = [ids[other], ids[index]];
  }
  return assignLottery({ ...input, participantIds: ids });
}
