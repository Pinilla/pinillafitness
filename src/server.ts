import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { openAccounts } from "./accounts.ts";
import { createApi } from "./api.ts";
import { ok, problem, sendReply, serveFile } from "./http.ts";
import { createLogin } from "./login.ts";
import { openReminders } from "./reminders.ts";
import { openUsers } from "./users.ts";

const HOST = process.env.HOST ?? "127.0.0.1";
const PORT = Number(process.env.PORT ?? 3400);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = process.env.FITNESS_DATA ?? join(ROOT, "data");
const PUSH_CONTACT = process.env.PUSH_CONTACT ?? "https://example.com";
const PUBLIC = join(ROOT, "public");
const CLIPS = join(DATA, "clips");
const CLIPS_PATH = "/clips/";
const MINUTE_MS = 60_000;

await mkdir(DATA, { recursive: true });
const users = await openUsers(join(DATA, "users.json"));
const accounts = openAccounts(join(DATA, "accounts"));
const reminders = await openReminders({
  dir: DATA,
  contact: PUSH_CONTACT,
  isCheckedIn: async (username, date) => (await accounts.get(username)).checkIns.isCheckedIn(date),
});
const login = createLogin(users, await loadSecret(join(DATA, "secret")));
const handleApi = createApi({ login, accounts, reminders });

async function loadSecret(path: string) {
  try {
    return await readFile(path);
  } catch {
    const secret = randomBytes(32);
    await writeFile(path, secret, { mode: 0o600 });
    return secret;
  }
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/healthz") {
    sendReply(res, ok({ ok: true }));
  } else if (url.pathname.startsWith("/api/")) {
    sendReply(res, await handleApi(req, url));
  } else if (url.pathname.startsWith(CLIPS_PATH) && isRead(req)) {
    await serveClip(req, res, url.pathname.slice(CLIPS_PATH.length));
  } else if (isRead(req)) {
    await serveFile(req, res, PUBLIC, publicFileName(url.pathname));
  } else {
    sendReply(res, problem(405, "method not allowed"));
  }
}

async function serveClip(req: IncomingMessage, res: ServerResponse, name: string) {
  if (!login.userOf(req)) {
    sendReply(res, problem(401, "log in to see the clips"));
    return;
  }
  await serveFile(req, res, CLIPS, name);
}

function isRead(req: IncomingMessage) {
  return req.method === "GET" || req.method === "HEAD";
}

function publicFileName(pathname: string) {
  return pathname === "/" ? "index.html" : pathname.slice(1);
}

function handleSafely(req: IncomingMessage, res: ServerResponse) {
  handle(req, res).catch((error) => {
    console.error(error);
    if (!res.headersSent) {
      sendReply(res, problem(400, "bad request"));
    }
  });
}

function checkReminders() {
  reminders.check(new Date()).catch((error) => console.error(error));
}

createServer(handleSafely).listen(PORT, HOST, () =>
  console.log(`pinillafitness on http://${HOST}:${PORT}`),
);
checkReminders();
setInterval(checkReminders, MINUTE_MS);
