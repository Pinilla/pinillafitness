import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stretchIds } from "../public/routines.js";

type ClipSource = { video: string; start: number; end: number; crop?: number[] };

const sources = JSON.parse(
  readFileSync(new URL("../scripts/clip-sources.json", import.meta.url), "utf8"),
) as Record<string, ClipSource>;

test("every stretch in a routine has a clip source", () => {
  assert.deepEqual(
    stretchIds().filter((id) => !sources[id]),
    [],
  );
});

test("each clip ends after it starts and lasts under 15 seconds", () => {
  for (const [id, source] of Object.entries(sources)) {
    const length = source.end - source.start;
    assert.ok(length > 0 && length < 15, id);
  }
});

test("each crop stays inside the video frame", () => {
  for (const [id, { crop }] of Object.entries(sources)) {
    if (crop) {
      const [x, y, width, height] = crop as [number, number, number, number];
      assert.ok(x >= 0 && y >= 0 && x + width <= 1 && y + height <= 1, id);
    }
  }
});
