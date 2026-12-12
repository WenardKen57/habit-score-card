import { z } from "zod";

const usernameField = z
  .string({ error: "Username is required" })
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(32, "Username must be at most 32 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can use letters, numbers, and underscores")
  .transform((value) => value.toLowerCase());

const newPasswordField = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const registerSchema = z
  .object({
    username: usernameField,
    password: newPasswordField,
  })
  .strict();

export const loginSchema = z
  .object({
    username: z
      .string({ error: "Username is required" })
      .trim()
      .min(1, "Username is required")
      .max(32, "Username must be at most 32 characters")
      .transform((value) => value.toLowerCase()),
    password: z
      .string({ error: "Password is required" })
      .min(1, "Password is required")
      .max(72, "Password must be at most 72 characters"),
  })
  .strict();
