const HOW_TOS = {
  "cable-bench-press": {
    setup: "bench-flat",
    muscles: ["chest (pectorals)", "triceps", "front shoulders"],
    steps: [
      "Lie down with your chest over the middle of the platform and both feet flat on the floor.",
      "Hold the bar over your chest with straight arms, hands a little wider than your shoulders. Then press the button on the bar to turn the weight on.",
      "Lower the bar to the middle of your chest over about 2 seconds. Keep your elbows about halfway between your sides and straight out.",
      "Press until your arms are straight. Stop each set with a rep or two left, because the machine is slow to take the weight off a stuck rep.",
    ],
  },
  "cable-split-squats": {
    setup: "split-squat",
    clipNote: "The clip has no weight. You hold a handle in each hand, arms straight down.",
    muscles: ["front thighs (quadriceps)", "glutes", "inner thighs"],
    steps: [
      "Stand with one foot in the middle of the platform and rest the top of the other foot on the bench behind you.",
      "Hold a handle in each hand with your arms straight down at your sides.",
      "Bend your front knee and drop straight down until your front thigh is about level with the floor. Your front heel stays down.",
      "Push through your front foot to stand up. Do every rep on one leg, then switch.",
    ],
  },
  "cable-lateral-raises": {
    setup: "standing-handles",
    muscles: ["side shoulders (deltoids)"],
    steps: [
      "Stand in the middle of the platform with a handle in each hand, arms at your sides. You can also sit on the bench.",
      "Keep a small bend in your elbows and lift both arms out to the sides.",
      "Stop when your hands reach shoulder height, a little lower than in the clip if your shoulder complains.",
      "Lower slowly, over about 2 seconds. If you have to swing, turn the weight down.",
    ],
  },
  "cable-triceps-extensions": {
    setup: "standing-front-edge",
    muscles: ["back of the upper arms (triceps)"],
    steps: [
      "Stand near the front edge of the platform, or sit on the bench facing away from it, so the cables come up behind you.",
      "Bring both handles behind your head with your elbows pointing up and close to your ears.",
      "Straighten your arms until your hands are over your head. Only your forearms move.",
      "Lower the handles behind your head until you feel a stretch in the back of your arms.",
    ],
  },
  "cable-crunches": {
    setup: "crunch",
    muscles: ["abs (rectus abdominis)"],
    steps: [
      "Slide the bench away if it's in your way. Lie on the floor with your knees bent and your head toward the long side of the platform, about a foot away.",
      "Hold a handle beside each ear and keep your hands there the whole time, so your abs pull the weight and your arms don't.",
      "Breathe out and curl your ribs toward your hips until your shoulder blades leave the floor. Your lower back stays down.",
      "Hold for a second, then lower slowly. Start light, at about 5 kg a side.",
    ],
  },
  "pull-ups": {
    muscles: ["upper back (lats)", "biceps"],
    clipNote: "The clip has palms facing each other. Use whichever grip your bar has.",
    steps: [
      "Hang from the bar with straight arms and your hands a little wider than your shoulders.",
      "Pull your shoulder blades down first, then pull your elbows toward your ribs.",
      "Go up until your chin is over the bar, without swinging or kicking.",
      "Lower all the way to straight arms. Stop each set one rep before you'd fail.",
    ],
  },
  "cable-romanian-deadlifts": {
    setup: "standing-bar",
    muscles: ["back of the thighs (hamstrings)", "glutes", "lower back"],
    steps: [
      "Stand in the middle of the platform, feet under your hips, with the bar against your thighs. Then turn the weight on.",
      "Keep your knees slightly bent and push your hips straight back, as if closing a door behind you.",
      "Let the bar slide down close to your legs until you feel a stretch behind your thighs, usually just below the knees. Your back stays flat.",
      "Squeeze your glutes and push your hips forward to stand up.",
    ],
  },
  "cable-bent-over-rows": {
    setup: "standing-bar",
    muscles: ["mid back", "upper back (lats)", "biceps"],
    steps: [
      "Stand in the middle of the platform and hold the bar with straight arms, palms facing you.",
      "Bend your knees a little and push your hips back until your chest points mostly at the floor. Keep your back flat and hold that position.",
      "Pull the bar to your belly button, with your elbows going back past your sides.",
      "Squeeze your shoulder blades together for a second, then lower until your arms are straight.",
    ],
  },
  "cable-reverse-flies": {
    setup: "standing-crossed",
    muscles: ["rear shoulders (deltoids)", "between the shoulder blades"],
    steps: [
      "Stand in the middle of the platform. Take the left cable in your right hand and the right cable in your left, so they cross in front of you.",
      "Bend your knees a little and push your hips back until your chest points mostly at the floor.",
      "With a small bend in your elbows, open your arms out to the sides until they're level with your back.",
      "Lower slowly until your hands meet. Use a light weight and don't shrug.",
    ],
  },
  "cable-curls": {
    setup: "standing-handles",
    muscles: ["front of the upper arms (biceps)"],
    steps: [
      "Stand in the middle of the platform with a handle in each hand, palms facing forward.",
      "Keep your elbows against your sides and curl both hands up to your shoulders.",
      "Lower over about 2 seconds until your arms are straight.",
      "If your elbows drift forward or you lean back, turn the weight down.",
    ],
  },
  "cable-overhead-press": {
    setup: "standing-bar",
    clipNote:
      "The clip uses handles. Move the bar the same way, in front of your face and then overhead.",
    muscles: ["shoulders (deltoids)", "triceps"],
    steps: [
      "Stand in the middle of the platform, feet hip-width apart, holding the bar at your collarbones with your hands just outside your shoulders.",
      "Tighten your stomach and glutes so you don't lean back.",
      "Press straight up, moving your head back a little to let the bar past, until your arms are straight.",
      "Lower to your collarbones under control. If your shoulder hurts, use the handles with your palms facing each other.",
    ],
  },
  "cable-incline-press": {
    setup: "bench-incline",
    muscles: ["upper chest (pectorals)", "front shoulders", "triceps"],
    steps: [
      "Set the back of the bench to about 30° and sit with your chest over the middle of the platform, feet flat on the floor.",
      "Start with a handle beside each side of your upper chest, palms facing your feet.",
      "Press up and slightly in until your arms are straight and your hands are over your upper chest.",
      "Lower over about 2 seconds until your hands are beside your chest again.",
    ],
  },
  "cable-hip-thrusts": {
    setup: "hip-thrust",
    clipNote:
      "The platform in the clip is bigger than yours. Your feet go on the floor in front of it.",
    muscles: ["glutes", "back of the thighs (hamstrings)"],
    steps: [
      "Sit in front of the bench with your upper back against its edge and the padded bar across the crease of your hips.",
      "Put your feet flat on the floor, about shoulder-width apart, so your shins are straight up and down at the top of the lift.",
      "Push through your heels and lift your hips until your body is level from shoulders to knees. Keep your chin tucked.",
      "Squeeze your glutes for a second, then lower your hips slowly.",
    ],
  },
  "cable-chest-supported-rows": {
    setup: "bench-face-down",
    clipNote: "The clip uses dumbbells. Your handles pull from the same place.",
    muscles: ["mid back", "upper back (lats)", "rear shoulders"],
    steps: [
      "Set the back of the bench to about 30°. Lie face down on it with your chest over the middle of the platform and your toes on the floor.",
      "Let your arms hang straight down with a handle in each hand.",
      "Pull your elbows up and back until your hands reach your ribs. Your chest stays on the bench.",
      "Squeeze your shoulder blades together for a second, then lower until your arms are straight.",
    ],
  },
  "cable-leg-extensions": {
    setup: "leg-extension",
    muscles: ["front thighs (quadriceps)"],
    steps: [
      "Sit on the end of the bench, facing away from the platform, with the strap on one ankle and the cable running back under the bench.",
      "Hold the sides of the bench and let that knee bend.",
      "Straighten your knee until your leg is out in front of you, and squeeze your thigh for a second.",
      "Lower slowly. Do every rep on one leg, then switch the strap and use the cable on the other side.",
    ],
  },
  "cable-leg-curls": {
    setup: "leg-curl",
    muscles: ["back of the thighs (hamstrings)"],
    steps: [
      "Stand on the floor at one end of the platform, facing it, with the strap on one ankle.",
      "Lean forward a little and hold the bench, or a sturdy chair, for balance.",
      "Keep your knees side by side and pull your heel up toward your backside.",
      "Lower slowly until your foot is almost on the floor. Do every rep on one leg, then switch.",
    ],
  },
};

export function findHowTo(liftId) {
  return HOW_TOS[liftId] ?? null;
}

export function howToIds() {
  return Object.keys(HOW_TOS);
}
