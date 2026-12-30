import { choices, defineElement, number } from "@bakingcore/overlay-elements";
import { BAR, compare, createBar, measureNames, Turn } from "../lib/compare.ts";
import { animate, h, leave } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { watchFigures } from "../lib/others.ts";
import { t } from "../lib/text.ts";

const CSS = `
  .root { --u: min(6.6cqh, 0.95cqw); }
  .panel { height: 100%; display: grid; align-items: center; padding: 0 calc(6 * var(--u)); }
  .bar { grid-template-columns: 1fr auto 1fr; row-gap: calc(1 * var(--u)); font-size: calc(4.8 * var(--u)); }
  .bar > .count { grid-row: 1; text-align: left; }
  .bar > .count.orange { grid-column: 3; text-align: right; }
  .bar .label { font-size: calc(3.2 * var(--u)); }
  .share { grid-column: 1 / -1; }
  .rail { height: calc(2.6 * var(--u)); }
`;

const AWAY = { opacity: 0, transform: "translateY(-40%)" };

/** One number at a time, for a few seconds. */
export default defineElement({
  props: {
    measures: choices(["possession", "boost", "shots"], measureNames, {
      label: t("Numbers, in turn", "Statistiques, à tour de rôle"),
      help: t(
        "Boost, speed and possession need the Replays plugin.",
        "Le boost, la vitesse et la possession demandent le plugin Replays.",
      ),
    }),
    every: number(45, { label: t("One every", "Une toutes les"), min: 5, max: 600, unit: "s" }),
    seconds: number(8, { label: t("Duration", "Durée"), min: 2, max: 60, unit: "s" }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "versus", BAR + CSS);
    const panel = h("div", "panel");
    box.append(panel);
    const figures = watchFigures(ctx);
    const turn = new Turn();
    let shown = false;

    return live(
      ctx,
      (match, props) => {
        const index = ctx.preview
          ? 0
          : turn.now(match?.phase === "playing", props.every, props.seconds);
        const known = match && index !== undefined ? compare(match, figures(match), props.measures) : [];
        const one = known[(index ?? 0) % Math.max(1, known.length)];
        if (match && one) {
          applyLook(box, props);
          applyTeamColors(box, props, match);
          panel.replaceChildren(createBar(ctx.language, one));
          box.hidden = false;
          if (!shown && !ctx.preview) animate(panel, [AWAY, {}], 350);
        } else if (shown && match) {
          void leave(panel, AWAY).then(() => {
            if (!shown) box.hidden = true;
          });
        } else if (!match) box.hidden = true;
        shown = one !== undefined;
      },
      { maxRate: 2 },
    );
  },
});
