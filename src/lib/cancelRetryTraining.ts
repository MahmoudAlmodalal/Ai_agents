// Controlled completion model: A is already cancelled, B is pending.
// This runs in memory; no actual preparation, network or file request.
export type Attempt = 'A' | 'B';
export type CancelRetryMode = 'unguarded' | 'guarded';
export type CompletionSnapshot = {
  completed: Attempt;
  preparing: boolean;
  requests: Attempt[];
  expectedPreparing: boolean;
  expectedRequests: Attempt[];
  matches: boolean;
};

export function runCancelRetryTraining(order: readonly Attempt[], mode: CancelRetryMode): CompletionSnapshot[] {
  let active: Attempt | null = 'B';
  const delivered = new Set<Attempt>();
  const requests: Attempt[] = [];
  const trace: CompletionSnapshot[] = [];
  for (const id of order) {
    if (delivered.has(id)) continue;
    delivered.add(id);
    // Bad version incorrectly treats "no active attempt" as permission
    // and clears another attempt's pending state in its finalizer.
    const ownsAttempt = active === id;
    if (ownsAttempt || (mode === 'unguarded' && active === null)) requests.push(id);
    if (ownsAttempt || mode === 'unguarded') active = null;
    // Independent acceptance criteria: B remains pending until its completion;
    // exactly B may request a download, never A.
    const expectedPreparing = !delivered.has('B');
    const expectedRequests: Attempt[] = expectedPreparing ? [] : ['B'];
    const preparing = active !== null;
    trace.push({
      completed: id, preparing, requests: [...requests], expectedPreparing, expectedRequests,
      matches: preparing === expectedPreparing && requests.join(',') === expectedRequests.join(','),
    });
  }
  return trace;
}
