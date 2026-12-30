import { choices, defineElement, toggle } from "@bakingcore/overlay-elements";
import { h, setVar, write } from "../lib/dom.ts";
import { statNames } from "../lib/labels.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { boostOf, followed, sideOf } from "../lib/match.ts";
import { say, t } from "../lib/text.ts";

const CSS = `
  .root { --u: min(1cqh, 0.27cqw); }
  .panel { height: 100%; display: flex; flex-direction: column; }
  .top {
    flex: 40; display: flex; align-items: center; justify-content: space-between; gap: calc(16 * var(--u));
    padding: 0 calc(18 * var(--u)); background: var(--team); color: var(--on-team);
  }
  .name { font-size: calc(27 * var(--u)); }
  .boost { font-size: calc(30 * var(--u)); font-weight: 800; }
  .rail { flex: none; height: calc(7 * var(--u)); background: color-mix(in srgb, var(--text) 14%, transparent); }
  .fill { height: 100%; background: var(--text); transform-origin: left; transition: transform 0.1s linear; }
  .stats { flex: 53; display: flex; align-items: center; padding: 0 calc(8 * var(--u)); }
  .stat { flex: 1; min-width: 0; text-align: center; }
  .number { font-size: calc(28 * var(--u)); font-weight: 800; }
  .title { margin-top: calc(3 * var(--u)); font-size: calc(11 * var(--u)); font-weight: 600; opacity: 0.7; text-transform: uppercase; }
`;

export default defineElement({
  props: {
    stats: choices(["score", "goals", "assists", "saves", "shots"], statNames, {
      label: t("Numbers", "Statistiques"),
    }),
    boost: toggle(true, { label: t("Show the boost", "Afficher le boost") }),
    showValue: toggle(true, { label: t("Show the boost as a number", "Afficher le boost en chiffres"), when: { boost: true } }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "player", CSS);
    const name = h("div", "name cut");
    const boostValue = h("div", "boost");
    const fill = h("div", "fill");
    const rail = h("div", "rail", fill);
    const stats = h("div", "stats");
    box.append(h("div", "panel", h("div", "top", name, boostValue), rail, stats));
    let layout = "";

    return live(
      ctx,
      (match, props) => {
        const player = match ? followed(match) : undefined;
        box.hidden = !player;
        if (!player) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        applySide(box, sideOf(player.team));
        write(name, player.name);

        const boost = props.boost ? boostOf(player.car) : undefined;
        write(boostValue, boost ?? "");
        boostValue.hidden = boost === undefined || !props.showValue;
        rail.hidden = boost === undefined;
        setVar(fill, "transform", `scaleX(${(boost ?? 0) / 100})`);

        const wanted = props.stats.join();
        if (wanted !== layout) {
          layout = wanted;
          stats.replaceChildren(
            ...props.stats.map((stat) =>
              h(
                "div",
                "stat",
                h("div", "number"),
                h("div", "title cut", say(ctx.language, statNames[stat])),
              ),
            ),
          );
          stats.hidden = props.stats.length === 0;
        }
        for (const [index, stat] of props.stats.entries()) {
          write(stats.children[index]?.firstElementChild as Element, player.stats[stat]);
        }
      },
      { maxRate: 30 },
    );
  },
});
