import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import session from "express-session";
import helmet from "helmet";
import { SESSION_COOKIE, sessionCookieOptions } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { habitRouter } from "./routes/habits.js";
import { meRouter } from "./routes/me.js";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const defaultClientDist = resolve(dirname(fileURLToPath(import.meta.url)), "../../client/dist");

export function createApp({
  sessionSecret,
  clientOrigin,
  nodeEnv,
  sessionStore,
  authRateLimit,
  clientDist = defaultClientDist,
}) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.nodeEnv = nodeEnv;

  app.use(helmet());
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

  const limiter =
    nodeEnv === "test" && !authRateLimit
      ? (req, res, next) => next()
      : rateLimit({
          windowMs: authRateLimit?.windowMs ?? FIFTEEN_MINUTES_MS,
          limit: authRateLimit?.limit ?? 10,
          standardHeaders: true,
          legacyHeaders: false,
          handler(req, res) {
            res.status(429).json({ error: "Too many attempts. Try again later." });
          },
        });
  app.use("/api/auth/login", limiter);
  app.use("/api/auth/register", limiter);

  app.get("/api/health", (req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/me", meRouter);
  app.use("/api/habits", habitRouter);
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  if (nodeEnv === "production") {
    const indexFile = resolve(clientDist, "index.html");
    app.use(express.static(clientDist));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      res.sendFile(indexFile, (error) => {
        if (error) next(error);
      });
    });
  }
  app.use(errorHandler);

  return app;
}
