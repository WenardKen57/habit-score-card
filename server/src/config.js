export const SESSION_COOKIE = "habit.sid";

const PLACEHOLDER_SECRET = "change-me-to-a-long-random-string";
const FOURTEEN_DAYS_MS = 1000 * 60 * 60 * 24 * 14;

export function loadConfig() {
  const mongodbUri = process.env.MONGODB_URI;
  const sessionSecret = process.env.SESSION_SECRET;
  const nodeEnv = process.env.NODE_ENV || "development";

  if (!mongodbUri) {
    throw new Error("MONGODB_URI is required");
  }
  if (!sessionSecret || sessionSecret.length < 16) {
    throw new Error("SESSION_SECRET must be at least 16 characters");
  }
  if (nodeEnv === "production" && sessionSecret === PLACEHOLDER_SECRET) {
    throw new Error("SESSION_SECRET must be replaced in production");
  }

  return {
    port: Number(process.env.PORT) || 5000,
    mongodbUri,
    sessionSecret,
    clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    nodeEnv,
    trustProxy: process.env.TRUST_PROXY === "true",
  };
}

export function sessionCookieOptions(nodeEnv) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: nodeEnv === "production",
    path: "/",
    maxAge: FOURTEEN_DAYS_MS,
  };
}
