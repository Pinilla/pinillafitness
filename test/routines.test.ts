import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSteps, routineSeconds } from "../public/routines.js";

test("each stretch runs twice, with a 30-second rest before the second set", () => {
  const straddle = buildSteps("full", {}).filter((step) => step.id === "straddle");
  assert.deepEqual(
    straddle.map((s) => [s.set, s.rest, s.getReady, s.hold]),
    [
      [1, false, 10, 60],
      [2, true, 30, 60],
    ],
  );
});

test("one-sided stretches do both sides in each set, with a shorter get-ready for the second side", () => {
  const pigeon = buildSteps("full", {}).filter((step) => step.id === "pigeon");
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

test("the full body routine runs the chin tuck, the prone cobra, the serratus wall slide, then the lower body stretches", () => {
  assert.deepEqual(
    buildSteps("full", {}).map((s) => s.id),
    [
      ...Array(2).fill("supine-chin-tuck"),
      ...Array(2).fill("prone-cobra"),
      ...Array(2).fill("wall-slide"),
      ...Array(2).fill("seated-hamstring"),
      ...Array(2).fill("straddle"),
      ...Array(4).fill("pigeon"),
      ...Array(4).fill("lunge"),
      ...Array(2).fill("splits"),
    ],
  );
});

test("every step names the muscles its stretch targets", () => {
  const withoutMuscles = buildSteps("full", {}).filter((step) => !(step.muscles?.length > 0));
  assert.deepEqual(withoutMuscles, []);
});

test("a saved time replaces the default hold for both sets of that stretch only", () => {
  const steps = buildSteps("full", { "wall-slide": 45 });
  assert.deepEqual(
    steps.filter((s) => s.id === "wall-slide").map((s) => s.hold),
    [45, 45],
  );
  assert.equal(steps.find((s) => s.id === "supine-chin-tuck").hold, 60);
});

test("a routine's length counts every hold, get-ready and rest", () => {
  const bothSidesTogether = 6 * (10 + 30 + 2 * 60);
  const oneSideAtATime = 2 * (10 + 5 + 30 + 5 + 4 * 60);
  assert.equal(routineSeconds("full", {}), bothSidesTogether + oneSideAtATime);
});
