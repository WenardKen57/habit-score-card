import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import session from "express-session";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";

const PASSWORD = "password123";
const IDENTITY = "a healthy, focused person";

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
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await new Promise((resolve, reject) => {
    sessionStore.clear((err) => (err ? reject(err) : resolve()));
  });
});

async function register(username) {
  const agent = request.agent(app);
  const response = await agent.post("/api/auth/register").send({ username, password: PASSWORD });
  assert.equal(response.status, 201);
  return agent;
}

async function saveIdentity(agent, identity = IDENTITY) {
  const response = await agent.put("/api/me/identity").send({ identity });
  assert.equal(response.status, 200);
  return response;
}

test("identity is required, limited to 200 characters, and editable", async () => {
  const agent = await register("maya");

  const missing = await agent.put("/api/me/identity").send({});
  assert.equal(missing.status, 400);

  const blank = await agent.put("/api/me/identity").send({ identity: "   " });
  assert.equal(blank.status, 400);
  assert.equal(blank.body.error, "Validation failed");

  const tooLong = await agent.put("/api/me/identity").send({ identity: "a".repeat(201) });
  assert.equal(tooLong.status, 400);

  const saved = await saveIdentity(agent, "a".repeat(200));
  assert.equal(saved.body.identity, "a".repeat(200));

  const updated = await saveIdentity(agent, IDENTITY);
  assert.equal(updated.body.identity, IDENTITY);
  const me = await agent.get("/api/me");
  assert.equal(me.body.identity, IDENTITY);
});

test("habits require an identity and stay private to that user", async () => {
  const maya = await register("maya");
  const ben = await register("ben");

  const blocked = await maya.post("/api/habits").send({ name: "Drink coffee when I wake up" });
  assert.equal(blocked.status, 409);
  assert.equal(blocked.body.error, "Set your identity before adding habits");
  assert.equal((await maya.get("/api/habits")).body.length, 0);

  const anonymous = await request(app).get("/api/habits");
  assert.equal(anonymous.status, 401);

  await saveIdentity(maya);
  const created = await maya.post("/api/habits").send({ name: "  Drink coffee when I wake up  " });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "Drink coffee when I wake up");
  assert.equal(created.body.score, null);
  assert.equal(created.body.goodReason, "");
  assert.equal(created.body.badReason, "");

  const tooLong = await maya.post("/api/habits").send({ name: "a".repeat(101) });
  assert.equal(tooLong.status, 400);

  const blank = await maya.post("/api/habits").send({ name: "   " });
  assert.equal(blank.status, 400);

  await maya.post("/api/habits").send({ name: "Scroll before breakfast" }).expect(201);
  const list = await maya.get("/api/habits");
  assert.equal(list.status, 200);
  assert.deepEqual(
    list.body.map((habit) => habit.name),
    ["Drink coffee when I wake up", "Scroll before breakfast"],
  );

  const benList = await ben.get("/api/habits");
  assert.deepEqual(benList.body, []);
  const stolen = await ben.put(`/api/habits/${created.body.id}`).send({ score: "negative" });
  assert.equal(stolen.status, 404);

  await saveIdentity(maya, "a person who reads");
  const afterIdentityEdit = await maya.get("/api/habits");
  assert.equal(afterIdentityEdit.body.length, 2);
});

test("a habit can be renamed, scored, and removed", async () => {
  const agent = await register("maya");
  await saveIdentity(agent);
  const created = await agent.post("/api/habits").send({ name: "Drink coffee when I wake up" });
  const id = created.body.id;

  const emptyUpdate = await agent.put(`/api/habits/${id}`).send({});
  assert.equal(emptyUpdate.status, 400);

  const badScore = await agent.put(`/api/habits/${id}`).send({ score: "bad" });
  assert.equal(badScore.status, 400);

  const longName = await agent.put(`/api/habits/${id}`).send({ name: "b".repeat(101) });
  assert.equal(longName.status, 400);

  const renamed = await agent.put(`/api/habits/${id}`).send({ name: "Drink water when I wake up" });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.name, "Drink water when I wake up");
  assert.equal(renamed.body.score, null);

  for (const score of ["positive", "negative", "neutral"]) {
    const scored = await agent.put(`/api/habits/${id}`).send({ score });
    assert.equal(scored.status, 200);
    assert.equal(scored.body.score, score);
    assert.equal(scored.body.name, "Drink water when I wake up");
  }

  const missing = await agent.delete("/api/habits/not-a-real-id");
  assert.equal(missing.status, 404);

  const removed = await agent.delete(`/api/habits/${id}`);
  assert.equal(removed.status, 204);
  const list = await agent.get("/api/habits");
  assert.deepEqual(list.body, []);
});

test("free text is stored without markup", async () => {
  const agent = await register("maya");
  const identity = await agent.put("/api/me/identity").send({
    identity: "  <b>a healthy person</b>\u0000  ",
  });
  assert.equal(identity.status, 200);
  assert.equal(identity.body.identity, "a healthy person");

  const created = await agent.post("/api/habits").send({
    name: "<script>alert(1)</script>Scroll",
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "alert(1)Scroll");

  const updated = await agent.put(`/api/habits/${created.body.id}`).send({
    badReason: "cost <i>time</i>",
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.badReason, "cost time");
  assert.equal(updated.body.name, "alert(1)Scroll");
});

test("good and bad reasons are optional and independent", async () => {
  const agent = await register("maya");
  await saveIdentity(agent);
  const created = await agent.post("/api/habits").send({ name: "Scroll before breakfast" });
  const id = created.body.id;
  await agent.put(`/api/habits/${id}`).send({ score: "negative" }).expect(200);

  const goodOnly = await agent.put(`/api/habits/${id}`).send({ goodReason: "  It is quiet  " });
  assert.equal(goodOnly.status, 200);
  assert.equal(goodOnly.body.goodReason, "It is quiet");
  assert.equal(goodOnly.body.badReason, "");
  assert.equal(goodOnly.body.score, "negative");

  const both = await agent.put(`/api/habits/${id}`).send({
    goodReason: "It is quiet",
    badReason: "I lose the morning",
  });
  assert.equal(both.status, 200);
  assert.equal(both.body.goodReason, "It is quiet");
  assert.equal(both.body.badReason, "I lose the morning");

  const cleared = await agent.put(`/api/habits/${id}`).send({ goodReason: "   " });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.goodReason, "");
  assert.equal(cleared.body.badReason, "I lose the morning");

  const tooLong = await agent.put(`/api/habits/${id}`).send({ badReason: "x".repeat(2001) });
  assert.equal(tooLong.status, 400);
  const stored = await agent.get("/api/habits");
  assert.equal(stored.body[0].badReason, "I lose the morning");
  assert.equal(stored.body[0].goodReason, "");
});
