import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { openUsers } from "../src/users.ts";

const PORT = 39_000 + Math.floor(Math.random() * 1000);
const BASE = `http://127.0.0.1:${PORT}`;
let dataDir = "";
let server: ChildProcess;

before(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "fitness-server-"));
  const users = await openUsers(join(dataDir, "users.json"));
  await users.add("pinilla", "pinilla-password");
  await users.add("sam", "sam-password");
  await mkdir(join(dataDir, "clips"));
  await writeFile(join(dataDir, "clips", "straddle.mp4"), "0123456789");
  server = spawn(process.execPath, ["src/server.ts"], {
    env: { ...process.env, PORT: String(PORT), FITNESS_DATA: dataDir },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await once(server.stdout!, "data");
});

after(async () => {
  server.kill();
  await once(server, "exit");
  await rm(dataDir, { recursive: true });
});

async function logIn(username: string, password: string) {
  const response = await fetch(`${BASE}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return {
    status: response.status,
    cookie: (response.headers.get("set-cookie") ?? "").split(";")[0]!,
  };
}

async function call(cookie: string, method: string, path: string, body?: unknown) {
  const headers: Record<string, string> = { cookie };
  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test("each person sees only their own check-ins and times", async () => {
  const pinilla = (await logIn("pinilla", "pinilla-password")).cookie;
  const sam = (await logIn("sam", "sam-password")).cookie;
  await call(pinilla, "PUT", "/api/checkins/2026-11-24", { activities: ["lift"] });
  await call(sam, "PUT", "/api/times", { times: { straddle: 120 } });

  const samDays = await call(sam, "GET", "/api/checkins?from=2026-11-01&to=2026-11-30");
  const pinillaTimes = await call(pinilla, "GET", "/api/times");
  assert.deepEqual(samDays.body, { checkIns: {}, first: null });
  assert.deepEqual(pinillaTimes.body, {});
});

test("a wrong password is refused", async () => {
  assert.equal((await logIn("sam", "pinilla-password")).status, 401);
});

test("the API needs a login, and a forged cookie doesn't count", async () => {
  assert.equal((await call("", "GET", "/api/me")).status, 401);
  assert.equal((await call("fitness=sam.forged", "GET", "/api/me")).status, 401);
});

test("stretch clips are only served to someone logged in", async () => {
  const sam = (await logIn("sam", "sam-password")).cookie;
  const loggedOut = await fetch(`${BASE}/clips/straddle.mp4`);
  const loggedIn = await fetch(`${BASE}/clips/straddle.mp4`, { headers: { cookie: sam } });
  assert.equal(loggedOut.status, 401);
  assert.equal(loggedIn.status, 200);
  assert.equal(loggedIn.headers.get("content-type"), "video/mp4");
});

test("phones don't reuse an old clip after it is replaced", async () => {
  const sam = (await logIn("sam", "sam-password")).cookie;
  const response = await fetch(`${BASE}/clips/straddle.mp4?v=2`, { headers: { cookie: sam } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "private, no-cache");
});

test("a clip request for a byte range gets just those bytes, as phones need to play video", async () => {
  const sam = (await logIn("sam", "sam-password")).cookie;
  const response = await fetch(`${BASE}/clips/straddle.mp4`, {
    headers: { cookie: sam, range: "bytes=2-5" },
  });
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 2-5/10");
  assert.equal(await response.text(), "2345");
});

test("logging in tells the page who is logged in", async () => {
  const sam = (await logIn("sam", "sam-password")).cookie;
  assert.deepEqual((await call(sam, "GET", "/api/me")).body, { username: "sam" });
});

test("logging a lift checks in the day as a lift", async () => {
  const pinilla = (await logIn("pinilla", "pinilla-password")).cookie;
  await call(pinilla, "PUT", "/api/lifts/2026-11-20", {
    lifts: { "overhead-press": { weight: 95, reps: [7, 7, 7] } },
  });
  const days = await call(pinilla, "GET", "/api/checkins?from=2026-11-20&to=2026-11-20");
  assert.deepEqual(days.body.checkIns, { "2026-11-20": ["lift"] });
});

test("a push/pull workout saves under its own name and moves the next one along", async () => {
  const { cookie } = await logIn("sam", "sam-password");
  const body = { lifts: { "cable-bench-press": { weight: 20, reps: [8, 8, 8] } } };
  const saved = await call(cookie, "PUT", "/api/lifts/2026-11-20?workout=push-1", body);
  assert.equal(saved.status, 200);
  const plan = await call(cookie, "GET", "/api/lifts/2026-11-24?workout=push-1");
  assert.equal(plan.body.lifts[0].weight, 21);
  const range = await call(cookie, "GET", "/api/lifts?from=2026-11-20&to=2026-11-24");
  assert.equal(range.body.nextPushPull, "pull-1");
});
