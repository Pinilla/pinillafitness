import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { openReminders } from "../src/reminders.ts";
import { withTempDir } from "./helpers.ts";

type Reminders = Awaited<ReturnType<typeof openReminders>>;
type IsCheckedIn = (username: string, date: string) => boolean;

const beforeNoon = new Date(2026, 10, 24, 11, 59);
const afterNoon = new Date(2026, 10, 24, 12, 1);
const beforeEvening = new Date(2026, 10, 24, 21, 29);
const afterEvening = new Date(2026, 10, 24, 21, 31);
const honoluluBeforeEvening = new Date(Date.UTC(2026, 10, 25, 7, 29));
const honoluluAfterEvening = new Date(Date.UTC(2026, 10, 25, 7, 31));
const pinillaPhone = "https://push.example.com/pinilla-phone";
const jackPhone = "https://push.example.com/jack-phone";
const honoluluPhone = "https://push.example.com/honolulu-phone";

async function withEmptyReminders(
  isCheckedIn: IsCheckedIn,
  run: (reminders: Reminders, pushed: string[]) => Promise<void>,
  status = 201,
) {
  await withTempDir(async (dir) => {
    const pushed: string[] = [];
    const post = async (url: string | URL | Request) => {
      pushed.push(String(url));
      return new Response(null, { status });
    };
    const reminders = await openReminders({
      dir,
      contact: "https://fitness.example",
      isCheckedIn: async (username, date) => isCheckedIn(username, date),
      post: post as typeof fetch,
    });
    await run(reminders, pushed);
  });
}

async function withReminders(
  checkedIn: string[],
  run: (reminders: Reminders, pushed: string[]) => Promise<void>,
) {
  await withEmptyReminders(
    (username) => checkedIn.includes(username),
    async (reminders, pushed) => {
      await reminders.subscribe("pinilla", { endpoint: pinillaPhone });
      await reminders.subscribe("jack", { endpoint: jackPhone });
      await run(reminders, pushed);
    },
  );
}

async function withHonoluluPhone(
  isCheckedIn: IsCheckedIn,
  run: (reminders: Reminders, pushed: string[]) => Promise<void>,
) {
  await withEmptyReminders(isCheckedIn, async (reminders, pushed) => {
    await reminders.subscribe("jack", { endpoint: honoluluPhone, timeZone: "Pacific/Honolulu" });
    await run(reminders, pushed);
  });
}

function countFor(pushed: string[], endpoint: string) {
  return pushed.filter((url) => url === endpoint).length;
}

test("the reminders are at noon and 9:30 PM", async () => {
  await withReminders([], async (reminders) => {
    assert.deepEqual(reminders.info().times, [
      { hour: 12, minute: 0 },
      { hour: 21, minute: 30 },
    ]);
  });
});

test("no reminder goes out before noon", async () => {
  await withReminders([], async (reminders, pushed) => {
    await reminders.check(beforeNoon);
    assert.deepEqual(pushed, []);
  });
});

test("at noon only the people who haven't checked in get a reminder", async () => {
  await withReminders(["jack"], async (reminders, pushed) => {
    await reminders.check(afterNoon);
    assert.deepEqual(pushed, [pinillaPhone]);
  });
});

test("a phone gets one reminder at noon and one at 9:30 PM", async () => {
  await withReminders(["jack"], async (reminders, pushed) => {
    await reminders.check(afterNoon);
    await reminders.check(new Date(2026, 10, 24, 15, 0));
    await reminders.check(beforeEvening);
    assert.equal(countFor(pushed, pinillaPhone), 1);
    await reminders.check(afterEvening);
    await reminders.check(new Date(2026, 10, 24, 23, 0));
    assert.equal(countFor(pushed, pinillaPhone), 2);
  });
});

test("a check-in after the noon reminder stops the 9:30 PM one", async () => {
  const checkedIn: string[] = [];
  await withReminders(checkedIn, async (reminders, pushed) => {
    await reminders.check(afterNoon);
    checkedIn.push("pinilla");
    await reminders.check(afterEvening);
    assert.equal(countFor(pushed, pinillaPhone), 1);
    assert.equal(countFor(pushed, jackPhone), 2);
  });
});

test("a server that starts after 9:30 PM sends one reminder, not one per missed time", async () => {
  await withReminders(["jack"], async (reminders, pushed) => {
    await reminders.check(new Date(2026, 10, 24, 22, 0));
    await reminders.check(new Date(2026, 10, 24, 22, 5));
    assert.deepEqual(pushed, [pinillaPhone]);
  });
});

test("a test reminder goes only to the asking person's phones", async () => {
  await withReminders([], async (reminders, pushed) => {
    assert.deepEqual(await reminders.sendTest("jack"), { sent: 1 });
    assert.deepEqual(pushed, [jackPhone]);
  });
});

test("a phone that logs in as someone else moves to their reminders", async () => {
  await withReminders(["jack"], async (reminders, pushed) => {
    await reminders.subscribe("jack", { endpoint: pinillaPhone });
    await reminders.check(afterEvening);
    assert.deepEqual(pushed, []);
  });
});

test("a phone the push service reports gone is dropped", async () => {
  await withEmptyReminders(
    () => false,
    async (reminders) => {
      await reminders.subscribe("jack", { endpoint: jackPhone });
      await reminders.check(afterNoon);
      assert.ok("error" in (await reminders.sendTest("jack")));
    },
    410,
  );
});

test("a phone saved before accounts existed gets nothing until it logs in", async () => {
  await withTempDir(async (dir) => {
    await writeFile(
      join(dir, "subscriptions.json"),
      JSON.stringify([{ endpoint: "https://push.example.com/old" }]),
    );
    const pushed: string[] = [];
    const reminders = await openReminders({
      dir,
      contact: "https://fitness.example",
      isCheckedIn: async () => false,
      post: (async (url: string) => {
        pushed.push(url);
        return new Response(null, { status: 201 });
      }) as typeof fetch,
    });
    await reminders.check(afterEvening);
    assert.deepEqual(pushed, []);
  });
});

test("an endpoint that isn't https is refused", async () => {
  await withReminders([], async (reminders) => {
    assert.ok(
      "error" in (await reminders.subscribe("jack", { endpoint: "http://push.example.com/x" })),
    );
  });
});

test("a phone is reminded at 9:30 PM in its own time zone", async () => {
  await withHonoluluPhone(
    () => false,
    async (reminders, pushed) => {
      await reminders.check(honoluluBeforeEvening);
      assert.equal(countFor(pushed, honoluluPhone), 1);
      await reminders.check(honoluluAfterEvening);
      assert.equal(countFor(pushed, honoluluPhone), 2);
    },
  );
});

test("a check-in counts on the phone's own date", async () => {
  await withHonoluluPhone(
    (_username, date) => date === "2026-11-24",
    async (reminders, pushed) => {
      await reminders.check(honoluluAfterEvening);
      assert.deepEqual(pushed, []);
    },
  );
});

test("a phone with an unknown time zone follows the server's clock", async () => {
  await withEmptyReminders(
    () => false,
    async (reminders, pushed) => {
      await reminders.subscribe("jack", { endpoint: honoluluPhone, timeZone: "Nowhere/Special" });
      await reminders.check(beforeNoon);
      assert.deepEqual(pushed, []);
      await reminders.check(afterNoon);
      assert.deepEqual(pushed, [honoluluPhone]);
    },
  );
});
