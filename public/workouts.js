import { findLift } from "./lifts.js";

const REST_SECONDS = { bigLift: 90, smallLift: 60 };
const TIMING = { warmUp: 240, perRep: 4, changeOver: 75 };

export const FULL_BODY = {
  id: "full-body",
  name: "Full body",
  focus: "All six lifts",
  lifts: [
    "overhead-press",
    "pull-ups",
    "bench-press",
    "standing-rows",
    "split-squats",
    "hip-thrusts",
  ],
  pair: [],
  finisher: [],
};

export const PUSH_PULL = [
  {
    id: "push-1",
    name: "Push 1",
    focus: "Bench and split squats",
    lifts: ["cable-bench-press", "cable-split-squats"],
    pair: ["cable-lateral-raises", "cable-triceps-extensions"],
    finisher: ["cable-crunches"],
  },
  {
    id: "pull-1",
    name: "Pull 1",
    focus: "Pull-ups, hamstrings and rows",
    lifts: ["pull-ups", "cable-romanian-deadlifts", "cable-bent-over-rows"],
    pair: ["cable-reverse-flies", "cable-curls"],
    finisher: [],
  },
  {
    id: "push-2",
    name: "Push 2",
    focus: "Overhead and incline press",
    lifts: ["cable-overhead-press", "cable-incline-press"],
    pair: ["cable-lateral-raises", "cable-triceps-extensions"],
    finisher: ["cable-crunches"],
  },
  {
    id: "pull-2",
    name: "Pull 2",
    focus: "Hip thrusts, rows and legs",
    lifts: ["cable-hip-thrusts", "cable-chest-supported-rows"],
    pair: ["cable-leg-extensions", "cable-leg-curls"],
    finisher: [],
  },
];

export const WORKOUTS = [FULL_BODY, ...PUSH_PULL];

export function findWorkout(id) {
  return WORKOUTS.find((workout) => workout.id === id) ?? null;
}

export function liftIds(workout) {
  return [...workout.lifts, ...workout.pair, ...workout.finisher];
}

export function restSecondsAfter(workout, liftId) {
  if (workout.lifts.includes(liftId)) {
    return REST_SECONDS.bigLift;
  }
  return liftId === workout.pair[0] ? 0 : REST_SECONDS.smallLift;
}

export function workoutMinutes(workout) {
  const working = liftIds(workout).reduce((total, id) => total + liftSeconds(workout, id), 0);
  const stations = workout.lifts.length + (workout.pair.length ? 1 : 0) + workout.finisher.length;
  return Math.round((TIMING.warmUp + working + (stations - 1) * TIMING.changeOver) / 60);
}

export function workoutsLogged(dayLifts) {
  const logged = Object.keys(dayLifts);
  const certain = WORKOUTS.filter((workout) =>
    logged.some((id) => liftIds(workout).includes(id) && !isShared(id)),
  );
  if (certain.length) {
    return certain;
  }
  return WORKOUTS.filter((workout) => logged.some((id) => liftIds(workout).includes(id))).slice(
    0,
    1,
  );
}

export function nextPushPull(liftDays) {
  const lastDay = Object.keys(liftDays)
    .filter((date) => pushPullLogged(liftDays[date]).length)
    .sort()
    .at(-1);
  if (!lastDay) {
    return PUSH_PULL[0];
  }
  const last = pushPullLogged(liftDays[lastDay]).at(-1);
  return PUSH_PULL[(PUSH_PULL.indexOf(last) + 1) % PUSH_PULL.length];
}

function pushPullLogged(dayLifts) {
  return workoutsLogged(dayLifts).filter((workout) => PUSH_PULL.includes(workout));
}

function isShared(liftId) {
  return WORKOUTS.filter((workout) => liftIds(workout).includes(liftId)).length > 1;
}

function liftSeconds(workout, liftId) {
  const lift = findLift(liftId);
  const sides = lift.eachLeg ? 2 : 1;
  const set = lift.topReps * sides * TIMING.perRep;
  return lift.sets * (set + restSecondsAfter(workout, liftId));
}
