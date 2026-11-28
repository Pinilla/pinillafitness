import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSteps, routineSeconds } from "../public/routines.js";

test("each stretch runs twice, with a 30-second rest before the second set", () => {
  const butterfly = buildSteps("lower", {}).filter((step) => step.id === "butterfly");
  assert.deepEqual(
    butterfly.map((s) => [s.set, s.rest, s.getReady, s.hold]),
    [
      [1, false, 10, 60],
      [2, true, 30, 60],
    ],
  );
});

test("one-sided stretches do both sides in each set, with a shorter get-ready for the second side", () => {
  const pigeon = buildSteps("lower", {}).filter((step) => step.id === "pigeon");
  assert.deepEqual(
    pigeon.map((s) => [s.set, s.side, s.getReady]),
    [
      [1, "Left side", 10],
      [1, "Right side", 5],
      [2, "Left side", 30],
      [2, "Right side", 5],
    ],
  );
});

test("the lower body routine finishes both sets of a stretch before moving to the next", () => {
  assert.deepEqual(
    buildSteps("lower", {}).map((s) => s.id),
    [
      ...Array(2).fill("butterfly"),
      ...Array(2).fill("seated-hamstring"),
      ...Array(2).fill("straddle"),
      ...Array(4).fill("pigeon"),
      ...Array(4).fill("lunge"),
      ...Array(2).fill("splits"),
    ],
  );
});

test("a saved time replaces the default hold for both sets of that stretch only", () => {
  const steps = buildSteps("upper", { "wall-lean": 45 });
  assert.deepEqual(
    steps.filter((s) => s.id === "wall-lean").map((s) => s.hold),
    [45, 45],
  );
  assert.equal(steps.find((s) => s.id === "supine-chin-tuck").hold, 60);
});

test("a routine's length counts every hold, get-ready and rest", () => {
  assert.equal(routineSeconds("upper", {}), 10 + 5 + 10 + 3 * (10 + 30) + 8 * 60 + 180);
  assert.equal(routineSeconds("lower", {}), 6 * (10 + 30) + 4 * 5 + 16 * 60);
});

test("a one-set stretch runs once, with its own default hold", () => {
  const mob = buildSteps("upper", {}).filter((step) => step.id === "thoracic-mob");
  assert.deepEqual(
    mob.map((s) => [s.set, s.sets, s.rest, s.getReady, s.hold]),
    [[1, 1, false, 10, 180]],
  );
});

test("a one-set stretch with sides does each side once", () => {
  const release = buildSteps("upper", {}).filter((step) => step.id === "neck-release");
  assert.deepEqual(
    release.map((s) => [s.set, s.side, s.getReady]),
    [
      [1, "Left side", 10],
      [1, "Right side", 5],
    ],
  );
});
