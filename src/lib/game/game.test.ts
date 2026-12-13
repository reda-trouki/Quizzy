import { describe, expect, it } from "vitest";

import { isCorrect, normalizeText, shuffle } from "./answers";
import { evaluateBadges } from "./badges";
import { levelForXp, levelProgress, levelThreshold } from "./levels";
import { scoreAnswer, xpForAttempt } from "./scoring";
import { dayKey, nextStreak, weekStart } from "./streak";

describe("scoreAnswer", () => {
  const base = { timeLimitSec: 20, basePoints: 100, streakBefore: 0 };

  it("gives nothing for a wrong answer and resets the streak", () => {
    expect(scoreAnswer({ ...base, correct: false, elapsedMs: 1000, streakBefore: 4 })).toEqual({
      points: 0, speedBonus: 0, streakBonus: 0, streakAfter: 0,
    });
  });

  it("gives the full speed bonus for an instant answer", () => {
    const r = scoreAnswer({ ...base, correct: true, elapsedMs: 0 });
    expect(r.speedBonus).toBe(50);
    expect(r.points).toBe(150);
    expect(r.streakAfter).toBe(1);
  });

  it("gives no speed bonus at or past the time limit", () => {
    expect(scoreAnswer({ ...base, correct: true, elapsedMs: 20_000 }).speedBonus).toBe(0);
    expect(scoreAnswer({ ...base, correct: true, elapsedMs: 99_000 }).speedBonus).toBe(0);
  });

  it("scales the speed bonus linearly", () => {
    expect(scoreAnswer({ ...base, correct: true, elapsedMs: 10_000 }).speedBonus).toBe(25);
  });

  it("adds a streak bonus capped at 5 steps", () => {
    expect(scoreAnswer({ ...base, correct: true, elapsedMs: 20_000, streakBefore: 2 }).streakBonus).toBe(20);
    expect(scoreAnswer({ ...base, correct: true, elapsedMs: 20_000, streakBefore: 12 }).streakBonus).toBe(50);
  });
});

describe("xpForAttempt", () => {
  it("adds completion and perfect bonuses", () => {
    expect(xpForAttempt(800, 5, 8)).toBe(80 + 25);
    expect(xpForAttempt(800, 8, 8)).toBe(80 + 25 + 50);
  });
});

describe("answers", () => {
  it("normalizes case, spacing, punctuation and diacritics", () => {
    expect(normalizeText("  Éclair!!  au   Chocolat ")).toBe("eclair au chocolat");
  });

  it("checks option answers by index", () => {
    expect(isCorrect("mcq", 2, "2")).toBe(true);
    expect(isCorrect("mcq", 2, "1")).toBe(false);
    expect(isCorrect("tf", 0, "0")).toBe(true);
    expect(isCorrect("mcq", 0, "")).toBe(false);
  });

  it("checks type-in answers against every accepted form", () => {
    const accepted = ["Mount Everest", "Everest"];
    expect(isCorrect("type", accepted, "everest")).toBe(true);
    expect(isCorrect("type", accepted, " MOUNT  everest. ")).toBe(true);
    expect(isCorrect("type", accepted, "k2")).toBe(false);
    expect(isCorrect("type", accepted, "")).toBe(false);
  });

  it("shuffles without mutating and keeps every item", () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(input);
  });
});

describe("levels", () => {
  it("follows 50 * L * (L - 1)", () => {
    expect([1, 2, 3, 4].map(levelThreshold)).toEqual([0, 100, 300, 600]);
  });

  it("finds the level for an xp total", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(599)).toBe(3);
    expect(levelForXp(-5)).toBe(1);
  });

  it("reports progress inside the level", () => {
    const p = levelProgress(150);
    expect(p).toMatchObject({ level: 2, current: 50, needed: 200, xpToNext: 150 });
    expect(p.ratio).toBeCloseTo(0.25);
  });
});

describe("daily streak", () => {
  it("starts at 1", () => {
    expect(nextStreak({ streak: 0, lastPlayedOn: null }, "2026-03-10")).toEqual({ streak: 1, lastPlayedOn: "2026-03-10" });
  });
  it("keeps the streak on the same day", () => {
    expect(nextStreak({ streak: 3, lastPlayedOn: "2026-03-10" }, "2026-03-10").streak).toBe(3);
  });
  it("increments on consecutive days, across month ends", () => {
    expect(nextStreak({ streak: 3, lastPlayedOn: "2026-02-28" }, "2026-03-01").streak).toBe(4);
  });
  it("resets after a gap", () => {
    expect(nextStreak({ streak: 9, lastPlayedOn: "2026-03-01" }, "2026-03-04").streak).toBe(1);
  });
  it("builds UTC day keys and week starts (Monday)", () => {
    expect(dayKey(new Date("2026-03-10T23:59:59Z"))).toBe("2026-03-10");
    expect(dayKey(weekStart(new Date("2026-03-15T12:00:00Z")))).toBe("2026-03-09");
    expect(dayKey(weekStart(new Date("2026-03-09T00:00:00Z")))).toBe("2026-03-09");
  });
});

describe("evaluateBadges", () => {
  it("awards a perfect round", () => {
    expect(evaluateBadges({ correctCount: 5, questionCount: 5 })).toContain("perfect_round");
    expect(evaluateBadges({ correctCount: 4, questionCount: 5 })).not.toContain("perfect_round");
  });
  it("awards speed demon for 3 fast answers", () => {
    expect(evaluateBadges({ correctElapsedMs: [1000, 3999, 2000, 9000] })).toContain("speed_demon");
    expect(evaluateBadges({ correctElapsedMs: [1000, 4000, 2000] })).not.toContain("speed_demon");
  });
  it("awards maker, master, streak and night owl", () => {
    const ids = evaluateBadges({ publishedQuizCount: 10, dailyStreak: 7, finishedAt: new Date("2026-03-10T02:00:00Z") });
    expect(ids).toEqual(expect.arrayContaining(["quiz_maker", "quiz_master", "streak_7", "night_owl"]));
  });
});

import { avatarSpec, isAvatarSeed, newAvatarSeed } from "../avatar";

describe("avatar", () => {
  it("is deterministic per seed", () => {
    expect(avatarSpec("abc12345")).toEqual(avatarSpec("abc12345"));
  });
  it("produces variety across seeds", () => {
    const looks = new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(avatarSpec(`seed${i}xx`))));
    expect(looks.size).toBeGreaterThan(40);
  });
  it("generates and validates seeds", () => {
    expect(isAvatarSeed(newAvatarSeed())).toBe(true);
    expect(isAvatarSeed("../etc")).toBe(false);
    expect(isAvatarSeed(42)).toBe(false);
  });
});
