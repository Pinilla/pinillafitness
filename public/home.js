import { request } from "./api.js";
import { countCheckIns, dayStatus, monthGrid } from "./calendar.js";
import { longDate, today } from "./dates.js";
import { byId, element, openDialog } from "./dom.js";
import { findLift, formatSets } from "./lifts.js";
import { ROUTINES, routineSeconds } from "./routines.js";
import { showToast } from "./toast.js";
import { FULL_BODY, PUSH_PULL, workoutMinutes, WORKOUTS, workoutsLogged } from "./workouts.js";

const ACTIVITY_NAMES = { lift: "lift", stretch: "stretch" };
const MENUS = { lift: "workouts", stretch: "routines" };

export function createHome({ getTimes, onError }) {
  let checkIns = {};
  let liftDays = {};
  let first = null;
  let nextPushPull = PUSH_PULL[0].id;
  let month = currentMonth();
  let openDate = null;

  async function load() {
    const { from, to } = loadRange(month);
    const [data, lifts] = await Promise.all([
      request("GET", `/api/checkins?from=${from}&to=${to}`),
      request("GET", `/api/lifts?from=${from}&to=${to}`),
    ]);
    checkIns = { ...outsideRange(checkIns, from, to), ...data.checkIns };
    liftDays = { ...outsideRange(liftDays, from, to), ...lifts.lifts };
    first = data.first;
    nextPushPull = lifts.nextPushPull;
  }

  function render() {
    renderToday(activitiesOn(today()));
    renderWorkouts(workoutsLogged(liftDays[today()] ?? {}), nextPushPull);
    renderCalendar();
    renderRoutineLengths(getTimes());
  }

  async function checkInToday(activity) {
    const current = activitiesOn(today());
    if (!current.includes(activity)) {
      await saveDay(today(), [...current, activity]);
    }
  }

  async function saveDay(date, activities) {
    await request("PUT", `/api/checkins/${date}`, { activities });
    await load();
    render();
  }

  async function moveMonth(by) {
    const date = new Date(month.year, month.month + by, 1);
    month = { year: date.getFullYear(), month: date.getMonth() };
    renderCalendar();
    await load();
    renderCalendar();
  }

  function renderCalendar() {
    const { year, month: monthIndex } = month;
    byId("month-label").textContent = new Date(year, monthIndex, 1).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    const days = monthGrid(year, monthIndex)
      .flat()
      .map((cell) => dayButton(cell));
    byId("calendar").replaceChildren(...days);
    byId("month-count").textContent = monthCountText(countCheckIns(checkIns, year, monthIndex));
  }

  function dayButton(cell) {
    const button = element("button", {
      type: "button",
      className: `day ${dayStatus(cell.date, today(), checkIns, first)}`,
      textContent: String(cell.day),
      disabled: cell.date > today(),
    });
    button.classList.toggle("outside", !cell.inMonth);
    button.classList.toggle("today", cell.date === today());
    button.setAttribute(
      "aria-label",
      `${longDate(cell.date)}. ${describeActivities(activitiesOn(cell.date))}`,
    );
    button.addEventListener("click", () => openDay(cell.date));
    return button;
  }

  function openDay(date) {
    openDate = date;
    byId("day-title").textContent = longDate(date);
    for (const box of dayCheckboxes()) {
      box.checked = activitiesOn(date).includes(box.value);
    }
    renderDayLifts(liftDays[date] ?? {});
    byId("day-workout").value = (workoutsLogged(liftDays[date] ?? {})[0] ?? FULL_BODY).id;
    openDialog("day-dialog");
  }

  async function answerDay() {
    const answer = byId("day-dialog").returnValue;
    if (answer === "lifts") {
      location.hash = `#lift-${byId("day-workout").value}-${openDate}`;
    } else if (answer === "save") {
      await saveOpenDay();
    }
  }

  async function saveOpenDay() {
    const checked = dayCheckboxes()
      .filter((box) => box.checked)
      .map((box) => box.value);
    await saveDay(openDate, checked);
    showToast("Saved.");
  }

  function activitiesOn(date) {
    return checkIns[date] ?? [];
  }

  function safely(handler) {
    return (...args) => Promise.resolve(handler(...args)).catch(onError);
  }

  byId("day-workout").replaceChildren(...WORKOUTS.map(workoutOption));
  for (const buttonId of Object.keys(MENUS)) {
    byId(buttonId).addEventListener("click", () => toggleMenu(buttonId));
  }
  byId("prev-month").addEventListener(
    "click",
    safely(() => moveMonth(-1)),
  );
  byId("next-month").addEventListener(
    "click",
    safely(() => moveMonth(1)),
  );
  byId("day-dialog").addEventListener("close", safely(answerDay));

  return { load, render, checkInToday };
}

function renderToday(activities) {
  byId("today-label").textContent = longDate(today());
  byId("today-status").textContent = describeActivities(activities);
  byId("lift").classList.toggle("done", activities.includes("lift"));
  byId("stretch").classList.toggle("done", activities.includes("stretch"));
}

function renderRoutineLengths(times) {
  for (const id of Object.keys(ROUTINES)) {
    const minutes = Math.round(routineSeconds(id, times) / 60);
    document.querySelector(`[data-length="${id}"]`).textContent = `about ${minutes} min`;
  }
}

function renderWorkouts(doneToday, nextId) {
  const link = (workout) =>
    workoutLink(workout, doneToday.includes(workout), workout.id === nextId);
  byId("workouts").replaceChildren(
    link(FULL_BODY),
    element("p", { className: "muted menu-label", textContent: "4-day push/pull" }),
    ...PUSH_PULL.map(link),
  );
}

function workoutLink(workout, isDone, isNext) {
  const row = element("a", { className: "routine", href: `#lift-${workout.id}` }, [
    element("span", { className: "workout-title" }, [
      element("span", { textContent: isDone ? `${workout.name} ✓` : workout.name }),
      element("span", { className: "muted", textContent: workout.focus }),
    ]),
    element("span", {
      className: "muted length",
      textContent: `about ${workoutMinutes(workout)} min`,
    }),
  ]);
  if (isNext) {
    row.classList.add("next");
    row.firstChild.firstChild.append(element("span", { className: "badge", textContent: "Next" }));
  }
  return row;
}

function workoutOption(workout) {
  return element("option", { value: workout.id, textContent: workout.name });
}

function toggleMenu(buttonId) {
  const opening = byId(MENUS[buttonId]).hidden;
  for (const [button, menu] of Object.entries(MENUS)) {
    const open = opening && button === buttonId;
    byId(menu).hidden = !open;
    byId(button).setAttribute("aria-expanded", String(open));
  }
}

function renderDayLifts(lifts) {
  const items = Object.entries(lifts).map(([id, log]) => dayLiftItem(findLift(id), log));
  byId("day-lifts").replaceChildren(...items);
  byId("day-log-lifts").textContent = items.length ? "Edit lifts" : "Log lifts";
}

function dayLiftItem(lift, log) {
  return element("li", {}, [
    element("span", { textContent: lift.name }),
    element("span", { className: "muted", textContent: formatSets(lift, log) }),
  ]);
}

function dayCheckboxes() {
  return [...byId("day-form").elements.activity];
}

function describeActivities(activities) {
  if (!activities.length) {
    return "Not checked in yet.";
  }
  const text = joinWords(activities.map((activity) => ACTIVITY_NAMES[activity]));
  return `Checked in: ${text[0].toUpperCase()}${text.slice(1)}.`;
}

function joinWords(words) {
  if (words.length < 2) {
    return words.join("");
  }
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

function monthCountText(count) {
  return count === 1 ? "Checked in 1 day this month." : `Checked in ${count} days this month.`;
}

function loadRange(month) {
  const days = monthGrid(month.year, month.month).flat();
  const from = days[0].date < today() ? days[0].date : today();
  const to = days.at(-1).date > today() ? days.at(-1).date : today();
  return { from, to };
}

function outsideRange(checkIns, from, to) {
  return Object.fromEntries(Object.entries(checkIns).filter(([date]) => date < from || date > to));
}

function currentMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}
