import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { loadUser, toPublicUser } from "../models/User.js";
import { identitySchema } from "../validation/schemas.js";

export const meRouter = Router();

meRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await loadUser(req.session.userId, "username identity");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    res.json(toPublicUser(user));
  }),
);

meRouter.put(
  "/identity",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { identity } = identitySchema.parse(req.body);
    const user = await loadUser(req.session.userId, "username identity");
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    user.identity = identity;
    await user.save();
    res.json(toPublicUser(user));
  }),
);
