import { Router } from "express";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, sessionCookieOptions } from "../config.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { User, toPublicUser } from "../models/User.js";
import { loginSchema, registerSchema } from "../validation/schemas.js";

const BCRYPT_COST = 12;
const dummyHash = bcrypt.hashSync("not-a-user-password", BCRYPT_COST);

export const authRouter = Router();

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, password } = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    const user = await User.create({ username, passwordHash });
    await establishSession(req, user._id);
    res.status(201).json(toPublicUser(user));
  }),
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { username, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ username }).select("+passwordHash");
    const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
    if (!user || !matches) {
      res.status(401).json({ error: "Invalid username or password" });
      return;
    }
    await establishSession(req, user._id);
    res.json(toPublicUser(user));
  }),
);

authRouter.post(
  "/logout",
  asyncHandler(async (req, res) => {
    await endSession(req, res);
    res.status(204).end();
  }),
);

function establishSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) {
        reject(err);
        return;
      }
      req.session.userId = String(userId);
      req.session.save((saveErr) => {
        if (saveErr) {
          reject(saveErr);
          return;
        }
        resolve();
      });
    });
  });
}

function endSession(req, res) {
  const cookieOptions = sessionCookieOptions(req.app.locals.nodeEnv);
  const clearOptions = {
    path: cookieOptions.path,
    httpOnly: cookieOptions.httpOnly,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
  };

  return new Promise((resolve, reject) => {
    if (!req.session) {
      res.clearCookie(SESSION_COOKIE, clearOptions);
      resolve();
      return;
    }
    req.session.destroy((err) => {
      res.clearCookie(SESSION_COOKIE, clearOptions);
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}
