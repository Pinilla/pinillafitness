import { test } from "node:test";
import assert from "node:assert/strict";
import { findHowTo, howToIds } from "../public/how-to.js";
import { findLift } from "../public/lifts.js";
import { hasSetup, setupCaption, setupDiagram } from "../public/setup-diagrams.js";
import { liftIds, PUSH_PULL } from "../public/workouts.js";

type HowTo = { setup?: string; muscles: string[]; steps: string[] };

const howTos = howToIds().map((id) => [id, findHowTo(id) as HowTo] as const);

test("every push/pull lift has a how-to", () => {
  assert.deepEqual(
    PUSH_PULL.flatMap(liftIds).filter((id: string) => !findHowTo(id)),
    [],
  );
});

test("every how-to belongs to a lift", () => {
  assert.deepEqual(
    howToIds().filter((id) => !findLift(id)),
    [],
  );
});

test("every how-to names its muscles and gives at least three steps", () => {
  for (const [id, { muscles, steps }] of howTos) {
    assert.ok(muscles.length > 0 && steps.length >= 3, id);
  }
});

test("every cable lift has a setup diagram", () => {
  for (const [id, { setup }] of howTos) {
    if (id.startsWith("cable-")) {
      assert.ok(setup && hasSetup(setup), id);
    }
  }
});

test("a setup diagram is read out with its caption", () => {
  assert.ok(setupDiagram("bench-flat").includes(setupCaption("bench-flat")));
});

test("a lift with no how-to finds nothing", () => {
  assert.equal(findHowTo("bench-press"), null);
});
