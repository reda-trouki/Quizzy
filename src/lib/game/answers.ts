/** Answer checking and normalisation. */

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export type QuestionType = "mcq" | "tf" | "type";

/** Stored answer: an option index for mcq/tf, a list of accepted strings for type-in. */
export type StoredAnswer = number | string[];

export function isCorrect(type: QuestionType, stored: StoredAnswer, response: string): boolean {
  if (type === "type") {
    if (!Array.isArray(stored)) return false;
    const given = normalizeText(response);
    return given.length > 0 && stored.some((accepted) => normalizeText(accepted) === given);
  }
  if (typeof stored !== "number") return false;
  return response.trim() !== "" && Number(response) === stored;
}

/** Fisher–Yates shuffle that does not mutate its input. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}
