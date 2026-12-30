import { defineElement, image, text, toggle } from "@bakingcore/overlay-elements";
import { bump, fitTwoLines, h, write } from "../lib/dom.ts";
import { teamName } from "../lib/labels.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { formatClock, sides, teamOf, type Side } from "../lib/match.ts";
import { places, seriesOf, watchSeries } from "../lib/others.ts";
import { t } from "../lib/text.ts";

const names = { group: t("Teams", "Équipes") };
const nameHelp = t(
  "Leave empty for the name given by the game.",
  "Laisser vide pour le nom donné par le jeu.",
);

/** `--u` is a hundredth of the height, or less when the box is narrow. */
const CSS = `
  .root { --u: min(1cqh, 0.125cqw); display: flex; }
  .panel { flex: 1; display: flex; align-items: stretch; }
  .side { flex: 1; min-width: 0; display: flex; align-items: stretch; }
  .side.orange { flex-direction: row-reverse; }
  .side.orange .name { text-align: right; }
  .name {
    flex: 1; align-self: center; padding: 0 calc(20 * var(--u));
    font-size: calc(36 * var(--u) * var(--fit, 1)); text-transform: uppercase; letter-spacing: 0.03em;
  }
  .name.two {
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
    white-space: normal; line-height: 1.1;
  }
  .logo { height: 100%; aspect-ratio: 1; object-fit: contain; padding: calc(12 * var(--u)); }
  .edge { width: calc(8 * var(--u)); background: var(--team); }
  .score {
    min-width: calc(110 * var(--u)); padding: 0 calc(20 * var(--u));
    display: grid; place-items: center;
    background: var(--team); color: var(--on-team);
    font-size: calc(68 * var(--u)); font-weight: 800;
  }
  .clock {
    min-width: calc(220 * var(--u)); padding: 0 calc(20 * var(--u));
    display: grid; place-items: center; font-size: calc(54 * var(--u));
  }
`;

export default defineElement({
  props: {
    showClock: toggle(true, { label: t("Show the time", "Afficher le temps") }),
    showNames: toggle(true, { ...names, label: t("Show the names", "Afficher les noms") }),
    blueName: text("", {
      ...names,
      label: t("Blue team", "Équipe bleue"),
      help: nameHelp,
      when: { showNames: true },
    }),
    orangeName: text("", {
      ...names,
      label: t("Orange team", "Équipe orange"),
      help: nameHelp,
      when: { showNames: true },
    }),
    blueLogo: image("", { ...names, label: t("Blue logo", "Logo bleu") }),
    orangeLogo: image("", { ...names, label: t("Orange logo", "Logo orange") }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "scoreboard", CSS);
    const clock = h("div", "clock");
    const parts = { blue: createSide("blue"), orange: createSide("orange") };
    box.append(h("div", "panel", parts.blue.node, clock, parts.orange.node));
    let shown: string | undefined;
    const lastSeries = watchSeries(ctx);

    return live(
      ctx,
      (match, props) => {
        box.hidden = !match;
        if (!match) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        clock.hidden = !props.showClock;
        write(clock, formatClock(match.clock));

        const series = seriesOf(match, lastSeries());
        for (const side of sides) {
          const { logo, name, score } = parts[side];
          const source = props[`${side}Logo`] || series?.teams[places(series)[side]]?.logo;
          logo.hidden = !source;
          if (source && logo.src !== source) logo.src = source;
          name.style.visibility = props.showNames ? "visible" : "hidden";
          write(name, props[`${side}Name`] || teamName(match, side, ctx.language, series));
          fitTwoLines(name, 0.4);
          const goals = String(teamOf(match, side)?.score ?? 0);
          if (score.textContent !== goals) {
            // Not for the first score shown, nor for a new match.
            if (shown === match.key && goals !== "0") bump(score.firstElementChild as Element);
            write(score.firstElementChild as Element, goals);
          }
        }
        shown = match.key;
      },
      { maxRate: 10 },
    );
  },
});

function createSide(side: Side) {
  const logo = h("img", "logo");
  logo.alt = "";
  const name = h("div", "name cut");
  const score = h("div", "score", h("span"));
  const node = h("div", `side ${side}`, h("div", "edge"), logo, name, score);
  applySide(node, side);
  return { node, logo, name, score };
}
