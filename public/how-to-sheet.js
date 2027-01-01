import { createClip } from "./clip.js";
import { byId, element, openDialog } from "./dom.js";
import { findHowTo } from "./how-to.js";
import { setupCaption, setupDiagram } from "./setup-diagrams.js";

export function createHowToSheet() {
  const clip = createClip(byId("how-to-clip"));
  byId("how-to-dialog").addEventListener("close", clip.stop);

  function open(lift) {
    const howTo = findHowTo(lift.id);
    byId("how-to-name").textContent = lift.name;
    byId("how-to-targets").textContent = `Works: ${howTo.muscles.join(", ")}`;
    byId("how-to-steps").replaceChildren(
      ...howTo.steps.map((step) => element("li", { textContent: step })),
    );
    showClipNote(howTo.clipNote);
    showSetup(howTo.setup);
    openDialog("how-to-dialog");
    byId("how-to-dialog").scrollTop = 0;
    clip.show(lift.id);
  }

  return { open };
}

function showClipNote(note) {
  byId("how-to-clip-note").hidden = !note;
  byId("how-to-clip-note").textContent = note ?? "";
}

function showSetup(setup) {
  byId("how-to-setup").hidden = !setup;
  if (setup) {
    byId("how-to-diagram").innerHTML = setupDiagram(setup);
    byId("how-to-caption").textContent = setupCaption(setup);
  }
}
