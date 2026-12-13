/** Level curve: threshold(L) = 50 * L * (L - 1). Level 1 starts at 0 XP. */

export function levelThreshold(level: number): number {
  return 50 * level * (level - 1);
}

export function levelForXp(xp: number): number {
  const safe = Math.max(0, xp);
  let level = 1;
  while (levelThreshold(level + 1) <= safe) level++;
  return level;
}

export type LevelProgress = {
  level: number;
  current: number;
  needed: number;
  ratio: number;
  xpToNext: number;
};

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  const floor = levelThreshold(level);
  const ceiling = levelThreshold(level + 1);
  const needed = ceiling - floor;
  const current = Math.max(0, xp) - floor;
  return { level, current, needed, ratio: current / needed, xpToNext: ceiling - Math.max(0, xp) };
}
