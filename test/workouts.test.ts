import { test } from "node:test";
import assert from "node:assert/strict";
import { findLift } from "../public/lifts.js";
import {
  findWorkout,
  FULL_BODY,
  liftIds,
  nextPushPull,
  PUSH_PULL,
  restSecondsAfter,
  workoutMinutes,
  WORKOUTS,
  workoutsLogged,
} from "../public/workouts.js";

const log = { weight: 20, reps: [8, 8, 8] };

function idsOf(workouts: { id: string }[]) {
  return workouts.map((workout) => workout.id);
}

test("every workout's lifts exist and appear once", () => {
  for (const workout of WORKOUTS) {
    const ids = liftIds(workout);
    assert.deepEqual(
      ids.filter((id: string) => !findLift(id)),
      [],
    );
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("full body takes 47 minutes and each push/pull workout takes 28 to 32", () => {
  assert.equal(workoutMinutes(FULL_BODY), 47);
  assert.deepEqual(PUSH_PULL.map(workoutMinutes), [32, 32, 30, 28]);
});

test("a big lift rests 90 seconds", () => {
  assert.equal(restSecondsAfter(findWorkout("push-1")!, "cable-bench-press"), 90);
});

test("a pair rests 60 seconds after its second lift and not after its first", () => {
  const push = findWorkout("push-1")!;
  assert.equal(restSecondsAfter(push, "cable-lateral-raises"), 0);
  assert.equal(restSecondsAfter(push, "cable-triceps-extensions"), 60);
});

test("a finisher rests 60 seconds", () => {
  assert.equal(restSecondsAfter(findWorkout("push-1")!, "cable-crunches"), 60);
});

test("both push workouts end with crunches", () => {
  for (const id of ["push-1", "push-2"]) {
    assert.equal(liftIds(findWorkout(id)!).at(-1), "cable-crunches");
  }
});

test("a day's workouts are the ones with a lift no other workout has", () => {
  const day = { "bench-press": log, "pull-ups": log, "cable-hip-thrusts": log };
  assert.deepEqual(idsOf(workoutsLogged(day)), ["full-body", "pull-2"]);
});

test("a day with only a lift that workouts share counts as the first workout with it", () => {
  assert.deepEqual(idsOf(workoutsLogged({ "cable-lateral-raises": log })), ["push-1"]);
});

test("push/pull starts at Push 1", () => {
  assert.equal(nextPushPull({}).id, "push-1");
});

test("the next push/pull workout follows the last one logged, with full body days ignored", () => {
  const days = {
    "2026-11-20": { "cable-bench-press": log },
    "2026-11-22": { "cable-romanian-deadlifts": log },
    "2026-11-24": { "bench-press": log },
  };
  assert.equal(nextPushPull(days).id, "push-2");
});

test("Push 1 comes after Pull 2", () => {
  assert.equal(nextPushPull({ "2026-11-20": { "cable-leg-curls": log } }).id, "push-1");
});
