import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Crop = [x: number, y: number, width: number, height: number];
type ClipSource = { start: number; end: number; crop?: Crop } & (
  { video: string } | { url: string }
);

const SOURCES = join(dirname(fileURLToPath(import.meta.url)), "clip-sources.json");
const YT_DLP = process.env.YT_DLP ?? "yt-dlp";
const DOWNLOADS = join(tmpdir(), "pinillafitness-clip-downloads");
const MAX_WIDTH = 480;

function makeClips(outputDir: string | undefined) {
  if (!outputDir) {
    throw new Error("Usage: node scripts/make-clips.ts <output folder> [clip id ...]");
  }
  mkdirSync(outputDir, { recursive: true });
  mkdirSync(DOWNLOADS, { recursive: true });
  for (const [clipId, source] of chosenSources(process.argv.slice(3))) {
    makeClip(source, join(outputDir, `${clipId}.mp4`));
    console.log(`Made ${clipId}.mp4`);
  }
}

function chosenSources(clipIds: string[]) {
  const all = Object.entries(
    JSON.parse(readFileSync(SOURCES, "utf8")) as Record<string, ClipSource>,
  );
  return clipIds.length === 0 ? all : all.filter(([id]) => clipIds.includes(id));
}

function makeClip(source: ClipSource, output: string) {
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y"],
    ...["-ss", String(source.start), "-to", String(source.end)],
    ...["-i", downloaded(source)],
    ...["-an", "-vf", videoFilter(source.crop)],
    ...["-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p"],
    ...["-movflags", "+faststart", output],
  ]);
}

function downloaded(source: ClipSource) {
  return "url" in source ? downloadedFile(source.url) : downloadedVideo(source.video);
}

function downloadedFile(url: string) {
  const file = join(DOWNLOADS, basename(new URL(url).pathname));
  if (!existsSync(file)) {
    execFileSync("curl", [
      "--silent",
      "--show-error",
      "--fail",
      "--location",
      "--output",
      file,
      url,
    ]);
  }
  return file;
}

function downloadedVideo(video: string) {
  const file = join(DOWNLOADS, `${video}.mp4`);
  if (!existsSync(file)) {
    execFileSync(YT_DLP, [
      ...["-q", "--no-warnings"],
      ...["-f", "bv*[ext=mp4]", "-S", "res:480"],
      ...["-o", file, "--", video],
    ]);
  }
  return file;
}

function videoFilter(crop: Crop | undefined) {
  const scale = `scale='min(${MAX_WIDTH},iw)':-2`;
  return crop ? `${cropFilter(crop)},${scale}` : scale;
}

function cropFilter([x, y, width, height]: Crop) {
  return `crop=iw*${width}:ih*${height}:iw*${x}:ih*${y}`;
}

makeClips(process.argv[2]);
