import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(30, "Keep it under 30 characters."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
