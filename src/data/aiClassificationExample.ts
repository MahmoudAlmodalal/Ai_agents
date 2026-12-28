export type ClassificationRow = {
  id: string;
  actual: boolean | null;
  suggested: boolean | null;
};

// Only compare reviewed binary labels with an explicit binary decision.
// Missing source judgment or response is not an explicit negative.
export function scoreTaskClassification(rows: readonly ClassificationRow[]) {
  if (rows.some(row => !row.id.trim()) || new Set(rows.map(row => row.id)).size !== rows.length) return null;
  let tp = 0, tn = 0, fp = 0, fn = 0, unscored = 0;
  for (const { actual, suggested } of rows) {
    if (actual === null || suggested === null) unscored++;
    else if (actual && suggested) tp++;
    else if (!actual && !suggested) tn++;
    else if (!actual && suggested) fp++;
    else fn++;
  }
  const scored = tp + tn + fp + fn;
  const ratio = (numerator: number, denominator: number) =>
    denominator === 0 ? null : { numerator, denominator };
  return {
    total: rows.length, scored, unscored, tp, tn, fp, fn,
    accuracy: ratio(tp + tn, scored),
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
  };
}

export const TASK_CLASSIFICATION_CASES = Array.from({ length: 20 }, (_, index) => ({
  id: 'M-' + String(index + 1).padStart(2, '0'),
  actual: index < 2,
  decisionA: false,
  decisionB: index < 4,
}));
