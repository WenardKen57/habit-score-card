import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import MongoStore from "connect-mongo";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { connectDb } from "./db.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: resolve(repoRoot, ".env") });

const config = loadConfig();
await connectDb(config.mongodbUri);

const app = createApp({
  sessionSecret: config.sessionSecret,
  clientOrigin: config.clientOrigin,
  nodeEnv: config.nodeEnv,
  sessionStore: MongoStore.create({
    client: mongoose.connection.getClient(),
  }),
});

if (config.trustProxy) {
  app.set("trust proxy", 1);
}

const host = config.nodeEnv === "production" ? "0.0.0.0" : "127.0.0.1";
app.listen(config.port, host, () => {
  console.log(`API listening on http://${host}:${config.port}`);
});
