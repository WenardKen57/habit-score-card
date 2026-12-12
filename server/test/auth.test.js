import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import session from "express-session";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";

const PASSWORD = "password123";

let mongo;
let app;
let sessionStore;

before(
  async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    sessionStore = new session.MemoryStore();
    app = createApp({
      sessionSecret: "test-session-secret",
      clientOrigin: "http://localhost:5173",
      nodeEnv: "test",
      sessionStore,
    });
  },
  { timeout: 180_000 },
);

after(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await new Promise((resolve, reject) => {
    sessionStore.clear((err) => (err ? reject(err) : resolve()));
  });
});

test("security headers are set and the server signature is hidden", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["x-powered-by"], undefined);
});

test("an oversized body is rejected as JSON", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ username: "a".repeat(20_000), password: PASSWORD });
  assert.equal(response.status, 413);
  assert.equal(response.body.error, "Request is too large");
});

test("repeated login attempts are rejected", async () => {
  const limitedApp = createApp({
    sessionSecret: "test-session-secret",
    clientOrigin: "http://localhost:5173",
    nodeEnv: "test",
    sessionStore,
    authRateLimit: { windowMs: 60_000, limit: 2 },
  });
  const body = { username: "nobody", password: PASSWORD };
  assert.equal((await request(limitedApp).post("/api/auth/login").send(body)).status, 401);
  assert.equal((await request(limitedApp).post("/api/auth/login").send(body)).status, 401);
  const blocked = await request(limitedApp).post("/api/auth/login").send(body);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error, "Too many attempts. Try again later.");
});

test("GET /api/health returns ok", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { ok: true });
});

test("unknown API routes return JSON 404", async () => {
  const response = await request(app).get("/api/unknown");
  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: "Not found" });
});

test("register stores a hashed password and returns the public profile", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ username: "Maya", password: PASSWORD });

  assert.equal(response.status, 201);
  assert.equal(response.body.username, "maya");
  assert.equal(response.body.identity, "");
  assert.equal(response.body.passwordHash, undefined);
  const cookie = response.headers["set-cookie"]?.find((value) => value.startsWith("habit.sid="));
  assert.ok(cookie);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.doesNotMatch(cookie, /Secure/i);

  const stored = await User.findOne({ username: "maya" }).select("+passwordHash");
  assert.ok(stored.passwordHash);
  assert.notEqual(stored.passwordHash, PASSWORD);
  assert.equal(stored.identity, "");
  assert.equal(stored.habits.length, 0);
});

test("register rejects a short password", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ username: "maya", password: "short" });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, "Validation failed");
  assert.equal(await User.countDocuments(), 0);
});

test("register rejects a duplicate username", async () => {
  await request(app).post("/api/auth/register").send({ username: "maya", password: PASSWORD }).expect(201);
  const response = await request(app)
    .post("/api/auth/register")
    .send({ username: "Maya", password: PASSWORD });

  assert.equal(response.status, 409);
  assert.equal(response.body.error, "Username is already taken");
});

test("login accepts any username casing and hides which field was wrong", async () => {
  await request(app).post("/api/auth/register").send({ username: "maya", password: PASSWORD }).expect(201);

  const success = await request(app).post("/api/auth/login").send({ username: "Maya", password: PASSWORD });
  assert.equal(success.status, 200);
  assert.equal(success.body.username, "maya");
  assert.equal(success.body.passwordHash, undefined);

  const wrongPassword = await request(app)
    .post("/api/auth/login")
    .send({ username: "maya", password: "wrong-password" });
  const unknownUser = await request(app)
    .post("/api/auth/login")
    .send({ username: "someone", password: PASSWORD });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownUser.status, 401);
  assert.equal(wrongPassword.body.error, "Invalid username or password");
  assert.equal(unknownUser.body.error, wrongPassword.body.error);
});

test("GET /api/me requires a session and returns only that user", async () => {
  const anonymous = await request(app).get("/api/me");
  assert.equal(anonymous.status, 401);

  const alice = request.agent(app);
  const ben = request.agent(app);

  await alice.post("/api/auth/register").send({ username: "alice", password: PASSWORD }).expect(201);
  await ben.post("/api/auth/register").send({ username: "ben", password: PASSWORD }).expect(201);

  const aliceMe = await alice.get("/api/me");
  const benMe = await ben.get("/api/me");

  assert.equal(aliceMe.status, 200);
  assert.equal(aliceMe.body.username, "alice");
  assert.equal(benMe.status, 200);
  assert.equal(benMe.body.username, "ben");
  assert.notEqual(aliceMe.body.id, benMe.body.id);
  assert.equal(aliceMe.body.passwordHash, undefined);
});

test("production session cookie is marked Secure only on HTTPS", async () => {
  const productionApp = createApp({
    sessionSecret: "test-session-secret",
    clientOrigin: "http://localhost:5173",
    nodeEnv: "production",
    sessionStore,
  });
  productionApp.set("trust proxy", 1);

  const overHttp = await request(productionApp)
    .post("/api/auth/register")
    .send({ username: "secure_user", password: PASSWORD });
  assert.equal(overHttp.status, 201);
  assert.equal(overHttp.headers["set-cookie"], undefined);

  const overHttps = await request(productionApp)
    .post("/api/auth/login")
    .set("X-Forwarded-Proto", "https")
    .send({ username: "secure_user", password: PASSWORD });
  const cookie = overHttps.headers["set-cookie"]?.find((value) => value.startsWith("habit.sid="));
  assert.equal(overHttps.status, 200);
  assert.match(cookie, /Secure/i);
  assert.match(cookie, /HttpOnly/i);
});

test("logout ends the session", async () => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ username: "maya", password: PASSWORD }).expect(201);
  const logout = await agent.post("/api/auth/logout");
  assert.equal(logout.status, 204);
  const me = await agent.get("/api/me");
  assert.equal(me.status, 401);
});

test("a new habit is stored unscored", async () => {
  const user = await User.create({
    username: "maya",
    passwordHash: "hash",
    habits: [{ name: "Drink coffee when I wake up" }],
  });

  assert.equal(user.habits[0].score, null);
  assert.equal(user.habits[0].goodReason, "");
  assert.equal(user.habits[0].badReason, "");
  assert.ok(user.habits[0]._id);
});

test("a habit score must be positive, negative, or neutral", async () => {
  await assert.rejects(
    () =>
      User.create({
        username: "maya",
        passwordHash: "hash",
        habits: [{ name: "Scroll in bed", score: "bad" }],
      }),
    { name: "ValidationError" },
  );
});
