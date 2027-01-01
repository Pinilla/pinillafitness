const PLATFORM = { left: 56, right: 144, middle: 95 };

const SETUPS = {
  "standing-bar": {
    view: { top: 50, height: 96 },
    caption: "Feet in the middle of the platform, with the bar just in front of your shins.",
    drawing: () => platform() + feet(97) + bar(78) + label(100, 62, "bar") + label(100, 140, "you"),
  },
  "standing-handles": {
    view: { top: 48, height: 80 },
    caption: "Feet in the middle of the platform, one cable on each side of you.",
    drawing: () =>
      platform() +
      feet(95) +
      cable(PLATFORM.left, 95, 70, 84) +
      cable(PLATFORM.right, 95, 130, 84) +
      hand(70, 84) +
      hand(130, 84) +
      label(100, 60, "a handle in each hand"),
  },
  "standing-front-edge": {
    view: { top: 48, height: 134 },
    caption: "Feet near the front edge, facing away from the cables, so they come up behind you.",
    drawing: () =>
      platform() +
      feet(111) +
      cable(PLATFORM.left, 95, 92, 88) +
      cable(PLATFORM.right, 95, 108, 88) +
      hand(92, 88) +
      hand(108, 88) +
      label(100, 60, "hands behind your head") +
      facingArrow(132, 160) +
      label(100, 176, "you face this way"),
  },
  "standing-crossed": {
    view: { top: 22, height: 124 },
    caption: "Feet in the middle of the platform. Each hand holds the cable from the other side.",
    drawing: () =>
      platform() +
      feet(103) +
      cable(PLATFORM.left, 95, 128, 50) +
      cable(PLATFORM.right, 95, 72, 50) +
      hand(72, 50) +
      hand(128, 50) +
      label(100, 34, "cables cross") +
      label(100, 140, "you"),
  },
  "bench-flat": {
    view: { top: 27, height: 140 },
    caption: "The bench runs across the platform, so a cable comes up on each side of your chest.",
    drawing: () =>
      platform() + benchAcross() + head(100, 50) + bar(95) + label(124, 52, "head", "start"),
  },
  "bench-incline": {
    view: { top: 27, height: 140 },
    caption: "The bench runs across the platform, with its back raised to about 30°.",
    drawing: () =>
      platform() +
      benchAcross() +
      benchHinge() +
      head(100, 50) +
      label(124, 46, "head,", "start") +
      label(124, 58, "raised end", "start") +
      label(124, 150, "seat", "start"),
  },
  "bench-face-down": {
    view: { top: 27, height: 156 },
    caption:
      "The bench runs across the platform, back raised. You lie face down with an arm on each side.",
    drawing: () =>
      platform() +
      benchAcross() +
      benchHinge() +
      head(100, 47) +
      cable(PLATFORM.left, 95, 74, 84) +
      cable(PLATFORM.right, 95, 126, 84) +
      hand(74, 84) +
      hand(126, 84) +
      toes(172) +
      label(124, 38, "face down,", "start") +
      label(124, 50, "raised end", "start") +
      label(118, 176, "toes on the floor", "start"),
  },
  "split-squat": {
    view: { top: 52, height: 124 },
    caption: "Front foot in the middle of the platform. Back foot on the bench behind you.",
    drawing: () =>
      benchBehind() +
      platform() +
      foot(100, 92) +
      foot(100, 152, 9) +
      label(100, 62, "front foot") +
      label(112, 156, "back foot", "start"),
  },
  "hip-thrust": {
    view: { top: 22, height: 154 },
    caption: "Upper back on the bench, hips over the middle of the platform, feet on the floor.",
    drawing: () =>
      benchBehind() +
      platform() +
      bar(95) +
      head(100, 155) +
      foot(86, 40) +
      foot(114, 40) +
      label(126, 44, "feet", "start") +
      label(100, 86, "bar over your hips"),
  },
  "leg-extension": {
    view: { top: 14, height: 166 },
    caption: "The bench runs across the platform. Sit on its end, facing away from the platform.",
    drawing: () =>
      `<g transform="translate(0 28)">${platform()}</g>` +
      '<rect class="bench" x="84" y="48" width="32" height="125" rx="5"/>' +
      cable(PLATFORM.left, 123, 78, 38) +
      head(100, 64) +
      foot(80, 30, 9) +
      label(124, 68, "you, sitting", "start") +
      label(70, 32, "ankle strap", "end"),
  },
  "leg-curl": {
    view: { top: 27, height: 156 },
    caption:
      "Stand on the floor past the end of the platform, facing it. The cable comes from in front.",
    drawing: () =>
      `<g transform="translate(40 0)">${platform() + benchAcross()}</g>` +
      cable(PLATFORM.left + 40, 95, 52, 102) +
      sidewaysFoot(44, 86) +
      sidewaysFoot(44, 104) +
      label(44, 72, "you") +
      label(44, 126, "ankle strap") +
      label(140, 176, "bench to hold"),
  },
  crunch: {
    view: { top: 12, height: 174 },
    caption:
      "On the floor, head about a foot from the long side. Both cables come from behind you.",
    drawing: () =>
      `<g transform="translate(0 -50)">${platform()}</g>` +
      cable(PLATFORM.left, 45, 88, 100) +
      cable(PLATFORM.right, 45, 112, 100) +
      hand(88, 102) +
      hand(112, 102) +
      head(100, 102) +
      '<rect class="body" x="90" y="113" width="20" height="38" rx="8"/>' +
      foot(90, 168) +
      foot(110, 168) +
      label(128, 106, "head", "start") +
      label(128, 172, "feet", "start"),
  },
};

export function hasSetup(name) {
  return name in SETUPS;
}

export function setupCaption(name) {
  return SETUPS[name].caption;
}

export function setupDiagram(name) {
  const { view, caption, drawing } = SETUPS[name];
  return `<svg viewBox="0 ${view.top} 200 ${view.height}" role="img" aria-label="Seen from above. ${caption}">${drawing()}</svg>`;
}

function platform() {
  const { left, right, middle } = PLATFORM;
  return (
    '<rect class="platform" x="50" y="70" width="100" height="50" rx="5"/>' +
    cableExit(left, middle) +
    cableExit(right, middle)
  );
}

function cableExit(x, y) {
  return `<circle class="cable-exit" cx="${x}" cy="${y}" r="4"/>`;
}

function benchAcross() {
  return '<rect class="bench" x="84" y="35" width="32" height="125" rx="5"/>';
}

function benchHinge() {
  return '<line class="bench" x1="84" y1="112" x2="116" y2="112"/>';
}

function benchBehind() {
  return '<rect class="bench" x="40" y="140" width="120" height="30" rx="5"/>';
}

function bar(y) {
  return `<line class="bar" x1="50" y1="${y}" x2="150" y2="${y}"/>`;
}

function cable(fromX, fromY, toX, toY) {
  return `<line class="cable" x1="${fromX}" y1="${fromY}" x2="${toX}" y2="${toY}"/>`;
}

function hand(x, y) {
  return `<circle class="hand" cx="${x}" cy="${y}" r="5"/>`;
}

function head(x, y) {
  return `<circle class="person" cx="${x}" cy="${y}" r="9"/>`;
}

function feet(y) {
  return foot(86, y) + foot(114, y);
}

function foot(x, y, length = 11) {
  return `<ellipse class="person" cx="${x}" cy="${y}" rx="6" ry="${length}"/>`;
}

function sidewaysFoot(x, y) {
  return `<ellipse class="person" cx="${x}" cy="${y}" rx="11" ry="6"/>`;
}

function toes(y) {
  return foot(92, y, 5) + foot(108, y, 5);
}

function facingArrow(fromY, toY) {
  return `<path class="facing" d="M100 ${fromY} V${toY} M94 ${toY - 7} L100 ${toY} L106 ${toY - 7}"/>`;
}

function label(x, y, text, anchor = "middle") {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
}
