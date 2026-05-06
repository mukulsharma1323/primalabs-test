const INPUT_COST_PER_1K = 0.001;
const OUTPUT_COST_PER_1K = 0.002;

export const calculateEstimatedCost = (
  inputTokens: number,
  outputTokens: number,
): number => {
  const cost =
    (inputTokens / 1000) * INPUT_COST_PER_1K +
    (outputTokens / 1000) * OUTPUT_COST_PER_1K;

  return Number(cost.toFixed(6));
};
