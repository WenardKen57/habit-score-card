import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { User, toPublicUser } from "../models/User.js";

export const meRouter = Router();

meRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    let user;
    try {
      user = await User.findById(req.session.userId).select("username identity");
    } catch (err) {
      if (err?.name === "CastError") {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      throw err;
    }

    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    res.json(toPublicUser(user));
  }),
);
