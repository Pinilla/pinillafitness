export function createClip(video) {
  video.addEventListener("error", () => {
    video.hidden = true;
  });

  function show(id) {
    video.hidden = false;
    video.src = `/clips/${id}.mp4?v=2`;
    if (!prefersReducedMotion()) {
      video.play().catch(() => {});
    }
  }

  return { show, stop: () => video.pause() };
}

function prefersReducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
