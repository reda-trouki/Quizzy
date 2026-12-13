/** Daily play streaks, keyed by UTC calendar day (YYYY-MM-DD). */

export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayNumber(key: string): number {
  return Math.floor(Date.parse(`${key}T00:00:00Z`) / 86_400_000);
}

export function nextStreak(
  previous: { streak: number; lastPlayedOn: string | null },
  today: string,
): { streak: number; lastPlayedOn: string } {
  if (!previous.lastPlayedOn) return { streak: 1, lastPlayedOn: today };
  const gap = dayNumber(today) - dayNumber(previous.lastPlayedOn);
  if (gap <= 0) return { streak: Math.max(1, previous.streak), lastPlayedOn: previous.lastPlayedOn };
  if (gap === 1) return { streak: previous.streak + 1, lastPlayedOn: today };
  return { streak: 1, lastPlayedOn: today };
}

/** Monday 00:00 UTC of the week containing `date`. Used by the weekly leaderboard. */
export function weekStart(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const offset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - offset);
  return d;
}
