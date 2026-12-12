import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import MongoStore from "connect-mongo";
import { createApp } from "./src/app.js";

const mongo = await MongoMemoryServer.create();
await mongoose.connect(mongo.getUri());
const app = createApp({
  sessionSecret: "preview-session-secret-value",
  clientOrigin: "http://localhost:5173",
  nodeEnv: "development",
  sessionStore: MongoStore.create({
    client: mongoose.connection.getClient(),
  }),
});
app.listen(5000, "127.0.0.1", () => {
  console.log("preview api ready");
});
