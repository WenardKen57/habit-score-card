import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import session from "express-session";
import request from "supertest";
import { createApp } from "../src/app.js";

let distDir;
let app;

before(async () => {
  distDir = await mkdtemp(join(tmpdir(), "habit-client-"));
  await mkdir(join(distDir, "assets"));
  await writeFile(join(distDir, "index.html"), "<!doctype html><title>Habit Score Card</title>");
  await writeFile(join(distDir, "assets", "app.js"), "console.log('habit');");
  app = createApp({
    sessionSecret: "test-session-secret",
    clientOrigin: "https://habit.example",
    nodeEnv: "production",
    sessionStore: new session.MemoryStore(),
    clientDist: distDir,
  });
});

after(async () => {
  if (distDir) {
    await rm(distDir, { recursive: true, force: true });
  }
});

test("production serves the score card and client assets", async () => {
  const home = await request(app).get("/");
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"], /html/);
  assert.match(home.text, /Habit Score Card/);

  const login = await request(app).get("/login");
  assert.equal(login.status, 200);
  assert.match(login.text, /Habit Score Card/);

  const asset = await request(app).get("/assets/app.js");
  assert.equal(asset.status, 200);
  assert.match(asset.headers["content-type"], /javascript/);
  assert.match(asset.text, /habit/);
});

test("production API routes stay JSON", async () => {
  const health = await request(app).get("/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(health.body, { ok: true });

  const missing = await request(app).get("/api/unknown");
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { error: "Not found" });
});
