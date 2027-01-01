import { request } from "./api.js";
import { longDate, shortDate, today } from "./dates.js";
import { byId, element } from "./dom.js";
import { findHowTo } from "./how-to.js";
import { createHowToSheet } from "./how-to-sheet.js";
import { findLift, formatSets, REPS_LIMITS } from "./lifts.js";
import { createRestTimer } from "./rest-timer.js";
import { restSecondsAfter } from "./workouts.js";

const SAVE_DELAY_MS = 600;

export function createWorkoutScreen({ onCheckIn, onDone, onError }) {
  let date = null;
  let workout = null;
  let cards = [];
  let saveTimer = null;
  let saving = Promise.resolve();
  const rest = createRestTimer();
  const howToSheet = createHowToSheet();

  async function open(newDate, newWorkout) {
    date = newDate;
    workout = newWorkout;
    cards = [];
    renderHeading(newDate, newWorkout);
    byId("workout-lifts").replaceChildren();
    const { lifts } = await request("GET", liftsPath(newDate, newWorkout));
    if (date !== newDate || workout !== newWorkout) {
      return;
    }
    cards = lifts.map((plan) => liftCard(plan, recordEntry, howToSheet.open));
    byId("workout-lifts").replaceChildren(...cardSections(cards, newWorkout));
  }

  function close() {
    saveNow();
    rest.stop();
    date = null;
    workout = null;
    cards = [];
    return saving;
  }

  function recordEntry(card, finishedSet) {
    showCardState(card);
    if (finishedSet && date === today()) {
      restAfter(card);
    }
    byId("workout-status").textContent = "";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, SAVE_DELAY_MS);
  }

  function restAfter(card) {
    const seconds = restSecondsAfter(workout, card.id);
    if (seconds > 0) {
      rest.start(seconds);
    } else {
      rest.stop();
    }
  }

  function saveNow() {
    if (saveTimer === null) {
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = null;
    const forDate = date;
    const path = liftsPath(date, workout);
    const lifts = enteredLifts(cards);
    saving = saving.then(() => send(forDate, path, lifts));
  }

  async function send(forDate, path, lifts) {
    try {
      await request("PUT", path, { lifts });
      showStatus(forDate, "Saved.");
    } catch (error) {
      showStatus(forDate, "Not saved yet. Change any number to try again.");
      onError(error);
    }
  }

  function showStatus(forDate, text) {
    if (forDate === date) {
      byId("workout-status").textContent = text;
    }
  }

  async function finish() {
    saveNow();
    await saving;
    onDone();
  }

  async function checkInOnly() {
    await onCheckIn();
    onDone();
  }

  function followVisibility() {
    if (document.visibilityState === "hidden") {
      saveNow();
    } else {
      rest.holdScreenAgain();
    }
  }

  byId("workout-done").addEventListener("click", () => finish().catch(onError));
  byId("workout-check-in").addEventListener("click", () => checkInOnly().catch(onError));
  document.addEventListener("visibilitychange", followVisibility);

  return { open, close };
}

function liftsPath(date, workout) {
  return `/api/lifts/${date}?workout=${workout.id}`;
}

function cardSections(cards, workout) {
  const sectionsOf = (ids) =>
    cards.filter((card) => ids.includes(card.id)).map((card) => card.section);
  const pair = workout.pair.length ? [pairGroup(sectionsOf(workout.pair))] : [];
  return [...sectionsOf(workout.lifts), ...pair, ...sectionsOf(workout.finisher)];
}

function pairGroup(sections) {
  return element("div", { className: "pair" }, [
    element("p", {
      className: "pair-label",
      textContent: "Back to back: one set of each, then rest",
    }),
    ...sections,
  ]);
}

function renderHeading(date, workout) {
  byId("workout-name").textContent = workout.name;
  byId("workout-date").textContent = longDate(date);
  byId("workout-status").textContent = "";
  byId("workout-check-in").hidden = date !== today();
}

function liftCard(plan, onEntry, onHowTo) {
  const lift = findLift(plan.id);
  const weight = weightInput(lift, plan.weight);
  const sets = plan.reps.map((count, index) => repsInput(count, placeholderFor(plan, index)));
  const hint = element("p", {
    className: "error",
    textContent: "Enter a weight to save this lift.",
  });
  const card = { id: plan.id, weight, sets, hint };
  const changed = () => onEntry(card, false);
  card.section = element("section", { className: "card lift-card" }, [
    liftHeading(lift, onHowTo),
    ...notesFor(lift, plan),
    weightRow(lift, weight, changed),
    setsRow(sets),
    hint,
  ]);
  weight.addEventListener("input", changed);
  for (const input of sets) {
    listenForSet(input, (finishedSet) => onEntry(card, finishedSet));
  }
  showCardState(card);
  return card;
}

function liftHeading(lift, onHowTo) {
  const name = element("h2", { textContent: lift.name });
  return element(
    "div",
    { className: "lift-heading" },
    findHowTo(lift.id) ? [name, howToButton(lift, onHowTo)] : [name],
  );
}

function howToButton(lift, onHowTo) {
  const button = element("button", {
    type: "button",
    className: "link how-to-button",
    textContent: "How to",
  });
  button.setAttribute("aria-label", `How to do ${lift.name}`);
  button.addEventListener("click", () => onHowTo(lift));
  return button;
}

function listenForSet(input, onChange) {
  let wasEmpty = input.value === "";
  input.addEventListener("input", () => {
    const finishedSet = wasEmpty && input.value !== "";
    wasEmpty = input.value === "";
    onChange(finishedSet);
  });
}

function notesFor(lift, plan) {
  const notes = [mutedNote(lastTimeText(lift, plan))];
  if (plan.goUp) {
    notes.push(element("p", { className: "go-up note", textContent: goUpText(lift, plan) }));
  }
  if (lift.kit) {
    notes.unshift(mutedNote(`${lift.kit}. ${repGoal(lift)}`));
  } else if (lift.eachLeg) {
    notes.push(mutedNote("Reps are for each leg."));
  }
  return notes;
}

function mutedNote(text) {
  return element("p", { className: "muted note", textContent: text });
}

function repGoal(lift) {
  return `${lift.lowReps} to ${lift.topReps} reps${lift.eachLeg ? " each leg" : ""}.`;
}

function goUpText(lift, plan) {
  const change =
    plan.weight > plan.last.weight ? `it's up ${lift.unit.step} ${lift.unit.label}` : "";
  return `${lift.topReps} on every set last time${change ? `, so ${change}` : ""}.`;
}

function lastTimeText(lift, plan) {
  if (!plan.last) {
    return "First time logging this lift.";
  }
  return `Last time, ${shortDate(plan.last.date)}: ${formatSets(lift, plan.last)}`;
}

function weightInput(lift, weight) {
  return element("input", {
    type: "number",
    inputMode: "decimal",
    value: weight === null ? "" : String(weight),
    placeholder: "0",
    ...lift.unit.limits,
  });
}

function weightRow(lift, input, onStep) {
  const { label, step } = lift.unit;
  return element("div", { className: "weight-row" }, [
    stepButton(input, -step, `${step} ${label} less`, onStep),
    element("label", { className: "weight-field" }, [
      input,
      element("span", {
        className: "muted",
        textContent: lift.bodyweight ? `${label} added` : label,
      }),
    ]),
    stepButton(input, step, `${step} ${label} more`, onStep),
  ]);
}

function stepButton(input, change, label, onStep) {
  const button = element("button", {
    type: "button",
    className: "icon-btn",
    textContent: change < 0 ? "−" : "+",
  });
  button.setAttribute("aria-label", label);
  button.addEventListener("click", () => {
    input.value = String(Math.max(0, (readNumber(input) ?? 0) + change));
    onStep();
  });
  return button;
}

function repsInput(count, placeholder) {
  return element("input", {
    type: "number",
    inputMode: "numeric",
    value: count === null ? "" : String(count),
    placeholder,
    ...REPS_LIMITS,
  });
}

function setsRow(inputs) {
  return element(
    "div",
    { className: "sets" },
    inputs.map((input, index) =>
      element("label", { className: "set" }, [
        element("span", { className: "muted", textContent: `Set ${index + 1}` }),
        input,
      ]),
    ),
  );
}

function placeholderFor(plan, index) {
  if (!plan.last || plan.goUp) {
    return "";
  }
  return String(plan.last.reps[index] ?? "");
}

function showCardState(card) {
  const reps = card.sets.map(readNumber);
  card.section.classList.toggle(
    "done",
    reps.every((count) => count !== null),
  );
  card.hint.hidden = readNumber(card.weight) !== null || reps.every((count) => count === null);
}

function enteredLifts(cards) {
  const lifts = {};
  for (const card of cards) {
    const weight = readNumber(card.weight);
    const reps = card.sets.map(readNumber);
    if (weight !== null && reps.some((count) => count !== null)) {
      lifts[card.id] = { weight, reps };
    }
  }
  return lifts;
}

function readNumber(input) {
  if (input.value === "" || !input.validity.valid) {
    return null;
  }
  return Number(input.value);
}
