/** Deterministic avatar generator: a seed string always yields the same character. */

export const AVATAR_COLORS = ["#FFD23F", "#FF8CA0", "#7DF0C4", "#7ADCF8", "#C7B8FF", "#FFB36B", "#B5F26B", "#FFB3D1"] as const;
export const AVATAR_EYES = ["round", "big", "happy", "wink", "sleepy"] as const;
export const AVATAR_MOUTHS = ["smile", "grin", "open", "smirk", "tongue", "ooh"] as const;
export const AVATAR_ACCESSORIES = ["star", "sprout", "bow", "headphones", "glasses", "party", "none"] as const;

export type AvatarSpec = {
  color: (typeof AVATAR_COLORS)[number];
  eyes: (typeof AVATAR_EYES)[number];
  mouth: (typeof AVATAR_MOUTHS)[number];
  accessory: (typeof AVATAR_ACCESSORIES)[number];
};

/** FNV-1a: small, stable string hash. */
function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const pick = <T,>(items: readonly T[], h: number, salt: number): T => items[hash(`${h}:${salt}`) % items.length] as T;

export function avatarSpec(seed: string): AvatarSpec {
  const h = hash(seed || "quizzy");
  return {
    color: pick(AVATAR_COLORS, h, 1),
    eyes: pick(AVATAR_EYES, h, 2),
    mouth: pick(AVATAR_MOUTHS, h, 3),
    accessory: pick(AVATAR_ACCESSORIES, h, 4),
  };
}

const SEED_PATTERN = /^[a-z0-9]{6,16}$/;
export const isAvatarSeed = (value: unknown): value is string => typeof value === "string" && SEED_PATTERN.test(value);

export function newAvatarSeed(random: () => number = Math.random): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(random() * 36)];
  return out;
}
