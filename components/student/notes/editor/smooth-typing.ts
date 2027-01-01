// Letters fade in as they are typed. Only their colour is repainted (CSS Custom Highlights):
// the page is not changed or laid out again, so typing stays fast and Arabic letters stay
// joined. Browsers without this feature simply show the letters at once.

import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";

const FADE_MS = 180;
/** How visible a new letter is at each step, in percent. */
const STEPS = [10, 40, 65, 85];
const LEVELS = STEPS.map((_, i) => `note-new-${i + 1}`);
/** More than this at once is a paste or an undo, not typing. */
const MAX_TYPED = 3;

let fresh: { range: Range; born: number }[] = [];
let running = false;
let styled = false;

/**
 * Added from here because the CSS build step doesn't know ::highlight() yet. The colour is
 * --typed (note-editor.module.css), as currentColor would fade once per parent element.
 */
function addStyles() {
  if (styled) return;
  styled = true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(STEPS.map((percent, i) => `::highlight(${LEVELS[i]}) { color: color-mix(in srgb, var(--typed) ${percent}%, transparent); }`).join("\n"));
  document.adoptedStyleSheets.push(sheet);
}

/** Moves every new letter to the level for its age. Stops by itself when all are fully visible. */
function paint(now: number) {
  fresh = fresh.filter((f) => now - f.born < FADE_MS);
  const levels = LEVELS.map(() => new Highlight());
  for (const f of fresh) levels[Math.max(0, Math.floor(((now - f.born) / FADE_MS) * LEVELS.length))]?.add(f.range);
  LEVELS.forEach((name, i) => (levels[i].size ? CSS.highlights.set(name, levels[i]) : CSS.highlights.delete(name)));
  running = fresh.length > 0;
  if (running) requestAnimationFrame(paint);
}

function fadeIn(range: Range) {
  fresh.push({ range, born: performance.now() });
  if (!running) paint(performance.now());
}

export const SmoothTyping = Extension.create({
  name: "smoothTyping",
  addProseMirrorPlugins() {
    if (typeof Highlight === "undefined" || !CSS.highlights) return [];
    addStyles();
    const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    return [
      new Plugin({
        view: () => ({
          update(view, before) {
            const { doc, selection } = view.state;
            const typed = doc.content.size - before.doc.content.size;
            // Typing makes the note longer by exactly as far as the cursor moved, within one line.
            if (typed < 1 || typed > MAX_TYPED || !selection.empty || lessMotion.matches || !view.hasFocus()) return;
            const from = selection.from - typed;
            if (before.selection.from !== from || selection.$from.parentOffset < typed) return;
            const start = view.domAtPos(from, 1);
            const end = view.domAtPos(selection.from, -1);
            const range = document.createRange();
            range.setStart(start.node, start.offset);
            range.setEnd(end.node, end.offset);
            fadeIn(range);
          },
        }),
      }),
    ];
  },
});
