import { z } from "zod";
import { sanitizeText } from "./sanitize.js";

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

const habitNameField = z
  .string({ error: "Name is required" })
  .transform(sanitizeText)
  .pipe(z.string().min(1, "Enter a habit.").max(100, "Name must be at most 100 characters"));

const reasonField = z
  .string({ error: "Reason must be text" })
  .transform(sanitizeText)
  .pipe(z.string().max(2000, "Reason must be at most 2000 characters"));

export const identitySchema = z
  .object({
    identity: z
      .string({ error: "Identity is required" })
      .transform(sanitizeText)
      .pipe(
        z
          .string()
          .min(1, "Write the identity you want to build.")
          .max(200, "Identity must be at most 200 characters"),
      ),
  })
  .strict();

export const createHabitSchema = z
  .object({
    name: habitNameField,
  })
  .strict();

export const updateHabitSchema = z
  .object({
    name: habitNameField.optional(),
    score: z
      .enum(["positive", "negative", "neutral"], {
        error: "Score must be positive, negative, or neutral",
      })
      .optional(),
    goodReason: reasonField.optional(),
    badReason: reasonField.optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.name !== undefined ||
      value.score !== undefined ||
      value.goodReason !== undefined ||
      value.badReason !== undefined,
    { message: "Provide a change to save" },
  );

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
