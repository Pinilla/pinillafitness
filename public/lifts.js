export const REPS_LIMITS = { min: 0, max: 99, step: 1 };

const POUNDS = { label: "lb", step: 5, limits: { min: 0, max: 2000, step: 0.25 } };
const KNOB_LIMITS = { min: 0, max: 75, step: 1 };
const KILOS_A_SIDE = { label: "kg a side", step: 1, limits: KNOB_LIMITS };
const ONE_CABLE_KILOS = { label: "kg", step: 1, limits: KNOB_LIMITS };

const FREE_WEIGHT = { unit: POUNDS, sets: 3, topReps: 7 };
const CABLE = { unit: KILOS_A_SIDE, sets: 3 };
const SMALL_CABLE = { unit: KILOS_A_SIDE, sets: 2 };
const ONE_LEG_CABLE = { unit: ONE_CABLE_KILOS, sets: 2, eachLeg: true };

export const LIFTS = [
  { ...FREE_WEIGHT, id: "overhead-press", name: "Overhead press" },
  { ...FREE_WEIGHT, id: "pull-ups", name: "Pull-ups", bodyweight: true },
  { ...FREE_WEIGHT, id: "bench-press", name: "Bench press" },
  { ...FREE_WEIGHT, id: "standing-rows", name: "Standing rows" },
  { ...FREE_WEIGHT, id: "split-squats", name: "Bulgarian split squats", eachLeg: true },
  { ...FREE_WEIGHT, id: "hip-thrusts", name: "Hip thrusts" },
  {
    ...CABLE,
    id: "cable-bench-press",
    name: "Bench press",
    kit: "Bar, bench across the platform",
    lowReps: 6,
    topReps: 8,
  },
  {
    ...CABLE,
    id: "cable-split-squats",
    name: "Bulgarian split squats",
    kit: "Handles, bench behind you",
    lowReps: 8,
    topReps: 10,
    eachLeg: true,
  },
  {
    ...CABLE,
    id: "cable-overhead-press",
    name: "Overhead press",
    kit: "Bar, standing",
    lowReps: 6,
    topReps: 8,
  },
  {
    ...CABLE,
    id: "cable-incline-press",
    name: "Incline press",
    kit: "Handles, bench across the platform at 30°",
    lowReps: 8,
    topReps: 10,
  },
  {
    ...CABLE,
    id: "cable-romanian-deadlifts",
    name: "Romanian deadlifts",
    kit: "Bar, standing",
    lowReps: 8,
    topReps: 10,
  },
  {
    ...CABLE,
    id: "cable-bent-over-rows",
    name: "Bent-over rows",
    kit: "Bar, standing",
    lowReps: 8,
    topReps: 10,
  },
  {
    ...CABLE,
    id: "cable-hip-thrusts",
    name: "Hip thrusts",
    kit: "Bar with a pad, bench behind you",
    lowReps: 8,
    topReps: 10,
  },
  {
    ...CABLE,
    id: "cable-chest-supported-rows",
    name: "Chest-supported rows",
    kit: "Handles, face down on the bench, across the platform at 30°",
    lowReps: 10,
    topReps: 12,
  },
  {
    ...SMALL_CABLE,
    id: "cable-lateral-raises",
    name: "Lateral raises",
    kit: "Handles, standing or sitting",
    lowReps: 12,
    topReps: 15,
  },
  {
    ...SMALL_CABLE,
    id: "cable-triceps-extensions",
    name: "Overhead triceps extensions",
    kit: "Handles, standing or sitting",
    lowReps: 10,
    topReps: 12,
  },
  {
    ...SMALL_CABLE,
    id: "cable-reverse-flies",
    name: "Reverse flies",
    kit: "Handles, bent over",
    lowReps: 12,
    topReps: 15,
  },
  { ...SMALL_CABLE, id: "cable-curls", name: "Curls", kit: "Handles", lowReps: 10, topReps: 12 },
  {
    ...SMALL_CABLE,
    id: "cable-crunches",
    name: "Lying cable crunches",
    kit: "Handles, on the floor, head toward the platform",
    lowReps: 10,
    topReps: 15,
  },
  {
    ...ONE_LEG_CABLE,
    id: "cable-leg-extensions",
    name: "Leg extensions",
    kit: "Ankle strap, sitting on the end of the bench",
    lowReps: 10,
    topReps: 12,
  },
  {
    ...ONE_LEG_CABLE,
    id: "cable-leg-curls",
    name: "Standing leg curls",
    kit: "Ankle strap, standing, holding a wall or chair",
    lowReps: 10,
    topReps: 12,
  },
];

export function findLift(id) {
  return LIFTS.find((lift) => lift.id === id) ?? null;
}

export function isAllowedWeight(lift, weight) {
  const { min, max, step } = lift.unit.limits;
  return (
    typeof weight === "number" && weight >= min && weight <= max && Number.isInteger(weight / step)
  );
}

export function isAllowedReps(reps) {
  return Number.isInteger(reps) && reps >= REPS_LIMITS.min && reps <= REPS_LIMITS.max;
}

export function formatWeight(lift, weight) {
  const amount = `${weight} ${lift.unit.label}`;
  if (!lift.bodyweight) {
    return amount;
  }
  return weight > 0 ? `Bodyweight + ${amount}` : "Bodyweight";
}

export function formatSets(lift, log) {
  const reps = log.reps.filter((count) => count !== null).join(", ");
  return `${formatWeight(lift, log.weight)} × ${reps}`;
}
