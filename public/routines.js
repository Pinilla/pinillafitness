export const DEFAULT_HOLD_SECONDS = 60;
export const HOLD_LIMITS = { min: 5, max: 600, step: 5 };
const FIRST_GET_READY_SECONDS = 10;
const SWITCH_SIDES_SECONDS = 5;
const REST_SECONDS = 30;
const SETS = 2;
const SIDES = ["Left side", "Right side"];

export const ROUTINES = {
  full: {
    name: "Full body",
    stretches: [
      {
        id: "supine-chin-tuck",
        name: "Lying chin tuck",
        sides: false,
        muscles: ["deep neck flexors", "suboccipitals at the base of the skull"],
        cues: [
          "Lie on your back with your shoulder blades drawn together a little.",
          "Nod your chin toward your belly button and lift the back of your head a millimeter off the floor, making a double chin. Think long, as if a string pulls your head away from your feet.",
          "Hold 10 seconds with your mouth closed and tongue behind your front teeth, relax, and repeat until the timer ends.",
        ],
      },
      {
        id: "prone-cobra",
        name: "Prone cobra",
        sides: false,
        muscles: [
          "between the shoulder blades (mid and lower trapezius, rhomboids)",
          "upper back (spinal erectors)",
        ],
        cues: [
          "Lie face down with your legs straight, your arms by your sides a little away from your body, and your forehead just off the floor.",
          "Draw your shoulder blades back and down, lift your chest an inch or two, and raise your arms with your thumbs turned up. Keep your feet down, your neck long and your eyes on the floor.",
          "Hold 10 seconds, lower, and repeat until the timer ends. Feel it between your shoulder blades. Lift less if your lower back pinches, and stop if your shoulder hurts.",
        ],
      },
      {
        id: "wall-slide",
        name: "Wall slide with lift-off",
        sides: false,
        muscles: ["serratus anterior", "lower trapezius"],
        cues: [
          "Stand facing a wall with your forearms on it, shoulder-width apart, elbows at shoulder height and little fingers toward the wall.",
          "Press your forearms gently into the wall so your shoulder blades spread around your ribs, then slide your arms up and a little out into a Y, keeping the press.",
          "At the top, lift your forearms an inch off the wall for 2 seconds, then slide back down. Repeat slowly until the timer ends.",
        ],
      },
      {
        id: "seated-hamstring",
        name: "Seated hamstring stretch",
        sides: false,
        muscles: ["hamstrings", "calves"],
        cues: [
          "Sit tall with both legs straight out in front of you, toes pointing up.",
          "Hinge forward from the hips and reach toward your feet.",
          "Keep your back long and stop where the backs of your legs stretch.",
        ],
      },
      {
        id: "straddle",
        name: "Straddle",
        sides: false,
        muscles: ["inner thighs (adductors)", "hamstrings"],
        cues: [
          "Sit with your legs as wide as is comfortable, toes pointing up.",
          "Keep your back long and walk your hands forward.",
          "Fold from the hips instead of rounding your back.",
        ],
      },
      {
        id: "pigeon",
        name: "Pigeon glute stretch",
        sides: true,
        muscles: ["glutes and piriformis (front leg)", "hip flexors (back leg)"],
        cues: [
          "Bring one shin forward across the mat, with the other leg straight behind you.",
          "Square your hips to the front.",
          "Walk your hands forward and lower your chest toward the front shin.",
        ],
      },
      {
        id: "lunge",
        name: "Kneeling lunge",
        sides: true,
        muscles: ["hip flexors (back leg)", "front of the thigh (back leg)"],
        cues: [
          "Kneel on one knee with the other foot flat in front of you.",
          "Tuck your tailbone and squeeze the glute of the back leg.",
          "Shift your hips forward until the front of the back hip stretches.",
        ],
      },
      {
        id: "splits",
        name: "Side splits",
        sides: false,
        muscles: ["inner thighs (adductors)", "groin (gracilis)"],
        cues: [
          "Stand with your feet wide, toes forward, and your hands on blocks or the floor.",
          "Slide both feet out to the sides, keeping your knees pointing up.",
          "Keep your hips in line with your feet and stop at a strong stretch that doesn't hurt.",
        ],
      },
    ],
  },
};

export function buildSteps(routineId, times) {
  return ROUTINES[routineId].stretches.flatMap((stretch) =>
    stepsFor(stretch, holdSeconds(stretch, times)),
  );
}

export function routineSeconds(routineId, times) {
  return buildSteps(routineId, times).reduce((sum, step) => sum + step.getReady + step.hold, 0);
}

export function isAllowedHold(seconds) {
  return (
    Number.isInteger(seconds) &&
    seconds >= HOLD_LIMITS.min &&
    seconds <= HOLD_LIMITS.max &&
    seconds % HOLD_LIMITS.step === 0
  );
}

export function stretchIds() {
  return Object.values(ROUTINES).flatMap((routine) =>
    routine.stretches.map((stretch) => stretch.id),
  );
}

function stepsFor(stretch, hold) {
  return setNumbers().flatMap((set) => setSteps(stretch, set, hold));
}

function setNumbers() {
  return Array.from({ length: SETS }, (_, index) => index + 1);
}

function setSteps(stretch, set, hold) {
  const sides = stretch.sides ? SIDES : [null];
  return sides.map((side, sideIndex) => ({
    id: stretch.id,
    name: stretch.name,
    cues: stretch.cues,
    muscles: stretch.muscles,
    side,
    set,
    sets: SETS,
    rest: set > 1 && sideIndex === 0,
    getReady: getReadySeconds(set, sideIndex),
    hold,
  }));
}

function getReadySeconds(set, sideIndex) {
  if (sideIndex > 0) {
    return SWITCH_SIDES_SECONDS;
  }
  return set === 1 ? FIRST_GET_READY_SECONDS : REST_SECONDS;
}

function holdSeconds(stretch, times) {
  return times?.[stretch.id] ?? DEFAULT_HOLD_SECONDS;
}
