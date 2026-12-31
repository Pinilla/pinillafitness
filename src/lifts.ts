import { join } from "node:path";
import { isDate } from "../public/dates.js";
import { findLift, isAllowedReps, isAllowedWeight, LIFTS } from "../public/lifts.js";
import { findWorkout, FULL_BODY, liftIds, nextPushPull } from "../public/workouts.js";
import { openJsonFile, type JsonFile } from "./json-file.ts";

type Lift = (typeof LIFTS)[number];
type Workout = typeof FULL_BODY;
type Reps = (number | null)[];
export type LiftLog = { weight: number; reps: Reps };
export type DayLifts = Record<string, LiftLog>;
export type LiftDays = Record<string, DayLifts>;
export type LastTime = LiftLog & { date: string };
export type LiftPlan = {
  id: string;
  weight: number | null;
  reps: Reps;
  last: LastTime | null;
  goUp: boolean;
};
export type LiftBook = {
  range(from: unknown, to: unknown): { lifts: LiftDays } | { error: string };
  nextPushPull(): string;
  workout(date: unknown, workoutId?: string): { lifts: LiftPlan[] } | { error: string };
  save(
    date: unknown,
    body: unknown,
    workoutId?: string,
  ): Promise<{ lifts: DayLifts } | { error: string }>;
};
type Options = { dir: string; checkIn(date: string): Promise<void> };

export async function openLifts({ dir, checkIn }: Options): Promise<LiftBook> {
  const file = await openJsonFile<LiftDays>(join(dir, "lifts.json"), {});

  return {
    range(from, to) {
      if (!isDate(from) || !isDate(to)) {
        return { error: "from and to must be YYYY-MM-DD dates." };
      }
      return { lifts: between(file.get(), from as string, to as string) };
    },
    nextPushPull() {
      return nextPushPull(file.get()).id;
    },
    workout(date, workoutId = FULL_BODY.id) {
      const workout = findWorkout(workoutId);
      if (!isDate(date) || !workout) {
        return { error: "That isn't a real date and workout." };
      }
      return {
        lifts: liftsOf(workout).map((lift) => planFor(lift, file.get(), date as string)),
      };
    },
    async save(date, body, workoutId = FULL_BODY.id) {
      const workout = findWorkout(workoutId);
      if (!isDate(date) || !workout) {
        return { error: "That isn't a real date and workout." };
      }
      const read = readWorkout(workout, body);
      if ("error" in read) {
        return read;
      }
      await replaceWorkout(file, date as string, workout, read.lifts);
      if (Object.keys(read.lifts).length) {
        await checkIn(date as string);
      }
      return read;
    },
  };
}

function liftsOf(workout: Workout): Lift[] {
  return liftIds(workout).map((id: string) => findLift(id)!);
}

function planFor(lift: Lift, days: LiftDays, date: string): LiftPlan {
  const logged = days[date]?.[lift.id];
  const last = lastTime(days, lift.id, date);
  return {
    id: lift.id,
    weight: logged?.weight ?? suggestedWeight(lift, last),
    reps: logged?.reps ?? emptySets(lift),
    last,
    goUp: last !== null && earnedRaise(lift, last.reps),
  };
}

function lastTime(days: LiftDays, liftId: string, before: string): LastTime | null {
  const date = Object.keys(days)
    .filter((day) => day < before && days[day]![liftId])
    .sort()
    .at(-1);
  return date ? { date, ...days[date]![liftId]! } : null;
}

function suggestedWeight(lift: Lift, last: LastTime | null) {
  if (!last) {
    return lift.bodyweight ? 0 : null;
  }
  if (!earnedRaise(lift, last.reps)) {
    return last.weight;
  }
  return Math.min(last.weight + lift.unit.step, lift.unit.limits.max);
}

function earnedRaise(lift: Lift, reps: Reps) {
  return (
    reps.length === lift.sets && reps.every((count) => count !== null && count >= lift.topReps)
  );
}

function emptySets(lift: Lift): Reps {
  return Array.from({ length: lift.sets }, () => null);
}

function readWorkout(workout: Workout, body: unknown): { lifts: DayLifts } | { error: string } {
  const lifts = (body as { lifts?: unknown } | null)?.lifts;
  if (!lifts || typeof lifts !== "object" || Array.isArray(lifts)) {
    return { error: "lifts must be an object." };
  }
  const unknown = Object.keys(lifts).find((id) => !liftIds(workout).includes(id));
  if (unknown !== undefined) {
    return { error: `${unknown} isn't a lift in ${workout.name}.` };
  }
  const read: DayLifts = {};
  for (const lift of liftsOf(workout)) {
    const log = readLog(lift, (lifts as Record<string, unknown>)[lift.id]);
    if ("error" in log) {
      return { error: `${lift.name}: ${log.error}` };
    }
    if (log.log) {
      read[lift.id] = log.log;
    }
  }
  return { lifts: read };
}

function readLog(lift: Lift, value: unknown): { log: LiftLog | null } | { error: string } {
  if (value === undefined) {
    return { log: null };
  }
  const { weight, reps } = (value ?? {}) as { weight?: unknown; reps?: unknown };
  if (!isAllowedWeight(lift, weight)) {
    return { error: weightError(lift) };
  }
  if (!Array.isArray(reps) || reps.length > lift.sets) {
    return { error: `reps must be a list of up to ${lift.sets} sets.` };
  }
  if (!reps.every((count) => count === null || isAllowedReps(count))) {
    return { error: "each set's reps must be a whole number from 0 to 99." };
  }
  return { log: hasReps(reps) ? { weight: weight as number, reps: padded(lift, reps) } : null };
}

function weightError(lift: Lift) {
  const { min, max, step } = lift.unit.limits;
  return `the weight must be ${min} to ${max} ${lift.unit.label}, in steps of ${step}.`;
}

function hasReps(reps: Reps) {
  return reps.some((count) => count !== null);
}

function padded(lift: Lift, reps: Reps): Reps {
  return [...reps, ...emptySets(lift)].slice(0, lift.sets);
}

async function replaceWorkout(
  file: JsonFile<LiftDays>,
  date: string,
  workout: Workout,
  lifts: DayLifts,
) {
  const { [date]: before = {}, ...otherDays } = file.get();
  const day = { ...withoutWorkout(before, workout), ...lifts };
  await file.set(Object.keys(day).length ? { ...otherDays, [date]: day } : otherDays);
}

function withoutWorkout(day: DayLifts, workout: Workout): DayLifts {
  return Object.fromEntries(Object.entries(day).filter(([id]) => !liftIds(workout).includes(id)));
}

function between(days: LiftDays, from: string, to: string): LiftDays {
  return Object.fromEntries(Object.entries(days).filter(([date]) => date >= from && date <= to));
}
