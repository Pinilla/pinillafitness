const DEFAULT_SECONDS = 60;
export const HOLD_LIMITS = { min: 5, max: 600, step: 5 };
const FIRST_GET_READY_SECONDS = 10;
const SWITCH_SIDES_SECONDS = 5;
const REST_SECONDS = 30;
const SETS = 2;
const SIDES = ["Left side", "Right side"];

export const ROUTINES = {
  lower: {
    name: "Lower body",
    stretches: [
      {
        id: "butterfly",
        name: "Butterfly",
        sides: false,
        cues: [
          "Sit tall with the soles of your feet together and your heels pulled in.",
          "Let your knees drop toward the floor.",
          "Hinge forward from the hips with a long back.",
        ],
      },
      {
        id: "seated-hamstring",
        name: "Seated hamstring stretch",
        sides: false,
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
        cues: [
          "Stand with your feet wide, toes forward, and your hands on blocks or the floor.",
          "Slide both feet out to the sides, keeping your knees pointing up.",
          "Keep your hips in line with your feet and stop at a strong stretch that doesn't hurt.",
        ],
      },
    ],
  },
  upper: {
    name: "Upper body",
    stretches: [
      {
        id: "neck-release",
        name: "Neck and upper trap release",
        sides: true,
        sets: 1,
        cues: [
          "Turn your chin toward the opposite shoulder, press your fingers into the side of your neck below the ear, and slowly lift your chin up and away as you slide your fingers down to your collarbone. Do 3 to 5 passes.",
          "Then drop that shoulder, tip your other ear toward your other shoulder, and dig your fingers into the top of the shoulder as you slide them along it. Do 5 or more passes.",
          "Keep your shoulders square and only move your head.",
        ],
      },
      {
        id: "supine-chin-tuck",
        name: "Lying chin tuck",
        sides: false,
        cues: [
          "Lie on your back with your shoulder blades drawn together a little.",
          "Nod your chin toward your belly button and lift the back of your head a millimeter off the floor, making a double chin. Think long, as if a string pulls your head away from your feet.",
          "Hold 10 seconds with your mouth closed and tongue behind your front teeth, relax, and repeat until the timer ends.",
        ],
      },
      {
        id: "thoracic-mob",
        name: "Thoracic mobilization",
        sides: false,
        sets: 1,
        seconds: 180,
        cues: [
          "Lie back over a foam roller at the bottom of your shoulder blades, hands at your temples.",
          "Extend back over the roller 3 times, side bend elbow toward hip 3 times, then bring your elbows in and rotate 3 times.",
          "Move the roller an inch higher and repeat, for 4 spots up your upper back. Keep your mouth closed and tongue up.",
        ],
      },
      {
        id: "wall-lean",
        name: "Wall lean",
        sides: false,
        cues: [
          "Stand with your heels 6 inches from a wall, and your butt, shoulders and head against it, chin tucked.",
          "Keep the chin tucked, look up, and bring your hips away from the wall, leaning back on your head and shoulders. Grow tall and keep your neck and traps relaxed.",
          "Hold 10 seconds breathing normally, bring your hips back, and repeat until the timer ends. Step farther from the wall to make it harder.",
        ],
      },
      {
        id: "slumpy-serratus",
        name: "Slumpy serratus activator",
        sides: false,
        cues: [
          "Start slumped, with your shoulders rounded and head forward.",
          "Straighten up tall with your chin tucked, turn your arms inward, and lift your straight arms back behind you while pinching your shoulder blades together and onto your ribs.",
          "Hold 10 seconds, keep that tension as your arms return to your sides, relax while staying tall, and repeat until the timer ends.",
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

export function defaultHold(stretch) {
  return stretch.seconds ?? DEFAULT_SECONDS;
}

export function stretchIds() {
  return Object.values(ROUTINES).flatMap((routine) =>
    routine.stretches.map((stretch) => stretch.id),
  );
}

function stepsFor(stretch, hold) {
  return setNumbers(stretch).flatMap((set) => setSteps(stretch, set, hold));
}

function setNumbers(stretch) {
  return Array.from({ length: setCount(stretch) }, (_, index) => index + 1);
}

function setCount(stretch) {
  return stretch.sets ?? SETS;
}

function setSteps(stretch, set, hold) {
  const sides = stretch.sides ? SIDES : [null];
  return sides.map((side, sideIndex) => ({
    id: stretch.id,
    name: stretch.name,
    cues: stretch.cues,
    side,
    set,
    sets: setCount(stretch),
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
  return times?.[stretch.id] ?? defaultHold(stretch);
}
