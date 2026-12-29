// Fictional complete commit ledger, same day and time zone. These IDs and
// values are training fixtures, not records from a live system.
export type RecoveryFixtureRow = { id: string; minute: number; value: string };
export const RECOVERY_POINT_EXAMPLE = {
  outage: 10 * 60 + 30,
  targetMinutes: 15,
  expected: [
    { id:'A-101', minute:10*60+5, value:'Training A' },
    { id:'B-102', minute:10*60+12, value:'Training B' },
    { id:'C-103', minute:10*60+24, value:'Training C' },
    { id:'D-104', minute:10*60+28, value:'Training D' },
  ],
} as const;

const sameRow = (a: RecoveryFixtureRow,b: RecoveryFixtureRow) =>
  a.id === b.id && a.minute === b.minute && a.value === b.value;

/** Evaluate the agreed cutoff against a trusted complete fixture ledger.
 * Latest visible timestamp is a separate observation, not a recovery point.
 * Unknown reference data can never prove compliance.
 */
export function recoveryPointCoverage(outage: number, targetMinutes: number, expected: readonly RecoveryFixtureRow[] | null, recovered: readonly RecoveryFixtureRow[]) {
  const cutoff=outage-targetMinutes;
  const latestSeen=recovered.length && recovered.every(row=>Number.isSafeInteger(row.minute))
    ? Math.max(...recovered.map(row=>row.minute)) : null;
  const unconfirmed=()=>({cutoff, latestSeen, missingBeforeCutoff:null, missingWithinWindow:null, status:'unconfirmed' as const});
  // The reference is a complete, pre-outage fixture ledger with one row per ID.
  // Duplicate identities (even equal values), unexpected records or writes
  // outside the snapshot invalidate this comparison, not proof of lost data.
  const validSnapshot=(rows:readonly RecoveryFixtureRow[])=>rows.every(row=>
    typeof row.id==='string'&&row.id.trim()&&Number.isSafeInteger(row.minute)
    &&row.minute>=0&&row.minute<=outage&&typeof row.value==='string')
    &&new Set(rows.map(row=>row.id)).size===rows.length;
  if(expected===null||!validSnapshot(expected)||!validSnapshot(recovered))return unconfirmed();
  const expectedIds=new Set(expected.map(row=>row.id));
  if(recovered.some(row=>!expectedIds.has(row.id)))return unconfirmed();
  const missing=expected.filter(row=>!recovered.some(candidate=>sameRow(row,candidate)));
  const missingBeforeCutoff=missing.filter(row=>row.minute<=cutoff).map(row=>row.id);
  const missingWithinWindow=missing.filter(row=>row.minute>cutoff).map(row=>row.id);
  return { cutoff, latestSeen, missingBeforeCutoff, missingWithinWindow, status: missingBeforeCutoff.length ? 'cutoff-not-met' as const : 'cutoff-met-for-fixture' as const };
}
