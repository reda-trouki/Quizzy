import { randomInt, randomUUID } from "node:crypto";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion

export const newId = () => randomUUID();

export function newQuizCode(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

export const normalizeCode = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
