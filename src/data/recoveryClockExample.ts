// All times are fictional minutes from midnight on the same day/time zone.
// File completion and an unverified read are not the recovery endpoint.
export const RESTORE_CLOCK_EXAMPLE = {
  outage: 10 * 60 + 30,
  fileRestored: 10 * 60 + 50,
  unverifiedRead: 10 * 60 + 55,
  confirmedJourney: 11 * 60 + 12,
  targetMinutes: 40,
} as const;

export function restoreClockResult(outage: number, fileRestored: number, confirmedJourney: number | null, targetMinutes: number) {
  if (!Number.isSafeInteger(outage) || !Number.isSafeInteger(fileRestored) || !Number.isSafeInteger(targetMinutes)
    || outage < 0 || fileRestored < outage || targetMinutes < 0
    || (confirmedJourney !== null && (!Number.isSafeInteger(confirmedJourney) || confirmedJourney < fileRestored))) return null;
  const fileMinutes = fileRestored - outage;
  const confirmedMinutes = confirmedJourney === null ? null : confirmedJourney - outage;
  return {
    fileMinutes,
    confirmedMinutes,
    deadline: outage + targetMinutes,
    status: confirmedMinutes === null ? 'unconfirmed' as const : confirmedMinutes <= targetMinutes ? 'met' as const : 'missed' as const,
    overrun: confirmedMinutes === null ? null : Math.max(0, confirmedMinutes - targetMinutes),
  };
}
