import cors from "cors";
import express from "express";
import session from "express-session";
import { SESSION_COOKIE, sessionCookieOptions } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { habitRouter } from "./routes/habits.js";
import { meRouter } from "./routes/me.js";

export function createApp({ sessionSecret, clientOrigin, nodeEnv, sessionStore }) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.nodeEnv = nodeEnv;

  app.use(express.json({ limit: "16kb" }));
  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    }),
  );
  app.use(
    session({
      name: SESSION_COOKIE,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: sessionCookieOptions(nodeEnv),
    }),
  );

  app.get("/api/health", (req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/me", meRouter);
  app.use("/api/habits", habitRouter);
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(errorHandler);

  return app;
}
