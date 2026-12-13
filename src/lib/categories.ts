/**
 * Quiz categories. Class names are written out in full so Tailwind can
 * detect them at build time (never build them from string fragments).
 */
export const CATEGORIES = [
  { id: "science", label: "Science", surface: "bg-cat-science" },
  { id: "geography", label: "Geography", surface: "bg-cat-geography" },
  { id: "film", label: "Film", surface: "bg-cat-film" },
  { id: "sport", label: "Sport", surface: "bg-cat-sport" },
  { id: "food", label: "Food", surface: "bg-cat-food" },
  { id: "tech", label: "Tech", surface: "bg-cat-tech" },
  { id: "history", label: "History", surface: "bg-cat-history" },
  { id: "music", label: "Music", surface: "bg-cat-music" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [CategoryId, ...CategoryId[]];

export function isCategoryId(value: string | undefined | null): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? { id: "other", label: "Other", surface: "bg-cat-other" };
}

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
