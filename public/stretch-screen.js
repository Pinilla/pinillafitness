import { minutesAndSeconds } from "./dates.js";
import { byId, element, openDialog } from "./dom.js";
import { buildSteps } from "./routines.js";
import { createScreenLock } from "./screen-lock.js";
import { startSession, updateSession, viewSession } from "./session.js";
import { playCue } from "./sound.js";

const TICK_MS = 200;
const COUNTDOWN_SECONDS = 3;

export function createStretchScreen({ onFinished, onQuit }) {
  let routineId = null;
  let session = null;
  let timer = null;
  let pausedBeforeEnd = false;
  const screen = createScreenLock();

  function start(id, times) {
    if (session && routineId === id) {
      return;
    }
    stop();
    routineId = id;
    session = startSession(buildSteps(id, times), Date.now());
    timer = setInterval(() => apply("tick"), TICK_MS);
    screen.hold();
    renderSession(session, viewSession(session, Date.now()));
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    session = null;
    screen.release();
  }

  function apply(action) {
    if (!session) {
      return;
    }
    const now = Date.now();
    const before = viewSession(session, now);
    session = updateSession(session, action, now);
    const after = viewSession(session, now);
    if (action === "tick") {
      signalChange(before, after);
    }
    if (after.phase === "done") {
      finish();
      return;
    }
    renderSession(session, after);
  }

  function finish() {
    const finishedId = routineId;
    stop();
    onFinished(finishedId);
  }

  function quit() {
    stop();
    onQuit();
  }

  function togglePause() {
    apply(isPaused() ? "resume" : "pause");
  }

  function askToEnd() {
    pausedBeforeEnd = isPaused();
    apply("pause");
    openDialog("end-dialog");
  }

  function answerEnd() {
    const choice = byId("end-dialog").returnValue;
    if (choice === "check-in") {
      finish();
    } else if (choice === "quit") {
      quit();
    } else if (!pausedBeforeEnd) {
      apply("resume");
    }
  }

  function isPaused() {
    return viewSession(session, Date.now()).paused;
  }

  byId("session-pause").addEventListener("click", togglePause);
  byId("session-skip").addEventListener("click", () => apply("skip"));
  byId("session-back").addEventListener("click", () => apply("back"));
  byId("session-end").addEventListener("click", askToEnd);
  byId("end-dialog").addEventListener("close", answerEnd);
  byId("session-clip").addEventListener("error", hideMissingClip);

  return { start, stop, keepScreenOnAgain: screen.holdAgain };
}

function signalChange(before, after) {
  const cue = cueFor(before, after);
  if (cue) {
    playCue(cue);
  }
}

function cueFor(before, after) {
  if (after.phase === "done") {
    return "done";
  }
  if (before.number !== after.number) {
    return "next";
  }
  if (before.phase !== after.phase) {
    return "hold";
  }
  if (
    after.secondsLeft !== before.secondsLeft &&
    after.secondsLeft > 0 &&
    after.secondsLeft <= COUNTDOWN_SECONDS
  ) {
    return "countdown";
  }
  return null;
}

function renderSession(session, view) {
  byId("session-progress").textContent = `${view.number} of ${view.count}`;
  byId("session-phase").textContent = phaseText(view);
  byId("session-name").textContent = view.step.name;
  byId("session-side").textContent = setAndSide(view.step);
  byId("session-clock").textContent = minutesAndSeconds(view.secondsLeft);
  byId("session-pause").textContent = view.paused ? "Resume" : "Pause";
  byId("session").dataset.phase = view.paused ? "paused" : view.phase;
  byId("session-next").textContent = nextText(session.steps[view.number]);
  renderStretch(view.step);
}

function phaseText(view) {
  if (view.paused) {
    return "Paused";
  }
  if (view.phase === "hold") {
    return "Hold";
  }
  return view.step.rest ? "Rest" : "Get ready";
}

function setAndSide(step) {
  return [`Set ${step.set} of ${step.sets}`, step.side].filter(Boolean).join(" · ");
}

function nextText(nextStep) {
  if (!nextStep) {
    return "Last one";
  }
  const details = [nextStep.side?.toLowerCase(), `set ${nextStep.set}`].filter(Boolean);
  return `Next: ${nextStep.name}, ${details.join(", ")}`;
}

function renderStretch(step) {
  const session = byId("session");
  if (session.dataset.stretch === step.id) {
    return;
  }
  session.dataset.stretch = step.id;
  showClip(step.id);
  byId("session-targets").textContent = `Targets: ${step.muscles.join(", ")}`;
  byId("session-cues").replaceChildren(
    ...step.cues.map((cue) => element("li", { textContent: cue })),
  );
}

function showClip(stretchId) {
  const clip = byId("session-clip");
  clip.hidden = false;
  clip.src = `/clips/${stretchId}.mp4`;
  if (!prefersReducedMotion()) {
    clip.play().catch(() => {});
  }
}

function hideMissingClip() {
  byId("session-clip").hidden = true;
}

function prefersReducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
