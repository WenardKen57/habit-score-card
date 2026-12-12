import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { loadUser, toPublicHabit } from "../models/User.js";
import { createHabitSchema, updateHabitSchema } from "../validation/schemas.js";

export const habitRouter = Router();

habitRouter.use(requireAuth);

habitRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = await loadUser(req.session.userId, "habits");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const habits = [...user.habits].sort((a, b) => a.createdAt - b.createdAt);
    res.json(habits.map(toPublicHabit));
  }),
);

habitRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name } = createHabitSchema.parse(req.body);
    const user = await loadUser(req.session.userId, "identity habits");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!user.identity.trim()) {
      res.status(409).json({ error: "Set your identity before adding habits" });
      return;
    }
    user.habits.push({ name });
    await user.save();
    res.status(201).json(toPublicHabit(user.habits[user.habits.length - 1]));
  }),
);

habitRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const changes = updateHabitSchema.parse(req.body);
    const user = await loadUser(req.session.userId, "habits");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const habit = user.habits.id(req.params.id);
    if (!habit) {
      res.status(404).json({ error: "Habit not found" });
      return;
    }
    if (changes.name !== undefined) habit.name = changes.name;
    if (changes.score !== undefined) habit.score = changes.score;
    if (changes.goodReason !== undefined) habit.goodReason = changes.goodReason;
    if (changes.badReason !== undefined) habit.badReason = changes.badReason;
    await user.save();
    res.json(toPublicHabit(habit));
  }),
);

habitRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = await loadUser(req.session.userId, "habits");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const habit = user.habits.id(req.params.id);
    if (!habit) {
      res.status(404).json({ error: "Habit not found" });
      return;
    }
    user.habits.pull(habit._id);
    await user.save();
    res.status(204).end();
  }),
);
