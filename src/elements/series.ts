import { defineElement, toggle } from "@bakingcore/overlay-elements";
import { h } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { createMarks, MARKS } from "../lib/marks.ts";
import { exampleSeries, seriesOf, watchSeries } from "../lib/others.ts";
import { say, t } from "../lib/text.ts";

const CSS = `
  .root { --u: min(3cqh, 0.32cqw); }
  .panel { height: 100%; display: flex; align-items: center; justify-content: center; gap: calc(3 * var(--u)); padding: 0 calc(4 * var(--u)); }
  .word { font-size: calc(15 * var(--u)); }
  .marks { flex: 1; gap: calc(3 * var(--u)); }
  .marks i { flex: 0 1 calc(40 * var(--u)); height: calc(11 * var(--u)); }
`;

/** Comes with the Tournament plugin: without it, there is nothing to show. */
export default defineElement({
  props: {
    word: toggle(false, { label: t("Write “Series”", "Écrire « Série »") }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "series", MARKS + CSS);
    const word = h("div", "word", say(ctx.language, t("Series", "Série")));
    const marks = createMarks();
    box.append(h("div", "panel", word, marks.node));
    const series = watchSeries(ctx);
    const example = ctx.preview
      ? exampleSeries("playing", { event: "", stage: "", next: "", teams: ["", ""] })
      : undefined;

    return live(
      ctx,
      (match, props) => {
        const shown = match ? (seriesOf(match, series()) ?? example) : undefined;
        box.hidden = !shown;
        if (!shown) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        word.hidden = !props.word;
        marks.paint(shown);
      },
      { maxRate: 2 },
    );
  },
});
