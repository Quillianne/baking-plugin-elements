import { defineElement } from "@bakingcore/overlay-elements";
import type { Match, Player } from "@bakingcore/sdk";
import { h, setVar, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot } from "../lib/look.ts";
import { boostOf, playersOf, resolveSide, sides } from "../lib/match.ts";
import { Respawns } from "../lib/respawn.ts";
import { tableSettings } from "../lib/table.ts";

const CSS = `
  .root { --u: min(0.4cqh, calc(100cqw / (var(--columns) * 106))); display: flex; align-items: flex-end; gap: calc(14 * var(--u)); }
  .root.mirror { justify-content: flex-end; }
  .column { flex: 0 0 calc(92 * var(--u)); height: calc(250 * var(--u)); position: relative; overflow: hidden; border-radius: var(--radius); background: var(--background); }
  .fill { position: absolute; inset: 0; background: var(--team); transform-origin: bottom; transition: transform 0.1s linear; }
  .value { position: absolute; left: 0; right: 0; top: calc(14 * var(--u)); text-align: center; font-size: calc(40 * var(--u)); font-weight: 800; }
  .who { position: absolute; left: 50%; bottom: calc(14 * var(--u)); width: calc(170 * var(--u)); transform-origin: 0 50%; transform: translateY(50%) rotate(-90deg); font-size: calc(28 * var(--u)); }
  .followed::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 calc(-6 * var(--u)) var(--text); }
  .followed .who { bottom: calc(20 * var(--u)); }
  .out { background: repeating-linear-gradient(135deg, var(--background) 0 calc(14 * var(--u)), color-mix(in srgb, var(--background) 80%, #fff) calc(14 * var(--u)) calc(28 * var(--u))); }
  .out .value { font-size: calc(76 * var(--u)); }
`;

const { stats, header, boost, showValue, onlyKnown, ...shared } = tableSettings({
  team: "blue",
  stats: [],
  header: false,
  onlyKnown: true,
});

/** Another version of `team-boost`: they share the names of their settings. */
export default defineElement({
  props: { showValue: { ...showValue, when: {} }, ...shared, onlyKnown: { ...onlyKnown, when: {} } },

  mount(root, ctx) {
    const box = createRoot(root, "columns", CSS);
    const respawns = new Respawns();
    let columns: Column[] = [];

    const playersIn = (match: Match, wanted: typeof ctx.props) =>
      (wanted.team === "both" ? sides : [resolveSide(match, wanted.team)]).flatMap((side) =>
        playersOf(match, side, wanted.order)
          .filter(({ car }) => !wanted.onlyKnown || boostOf(car) !== undefined)
          .map((player) => ({ side, player })),
      );

    return live(
      ctx,
      (match, props) => {
        const shown = match ? playersIn(match, props) : [];
        box.hidden = shown.length === 0;
        if (!match || shown.length === 0) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        box.classList.toggle("mirror", props.mirror);
        setVar(box, "--columns", String(Math.max(shown.length, props.rows)));
        if (columns.length !== shown.length) {
          columns = shown.map(() => new Column());
          box.replaceChildren(...columns.map(({ node }) => node));
        }
        for (const [index, { side, player }] of shown.entries()) {
          const column = columns[index] as Column;
          applySide(column.node, side);
          const followed = props.followed && player.shortcut === match.target?.shortcut;
          column.paint(player, props.showValue, followed, match.phase === "podium" ? undefined : respawns.left(player));
        }
      },
      { maxRate: 20 },
    );
  },
});

class Column {
  readonly #fill = h("div", "fill");
  readonly #value = h("div", "value");
  readonly #name = h("div", "who cut");
  readonly node = h("div", "column", this.#fill, this.#value, this.#name);

  paint(player: Player, showValue: boolean, followed: boolean, away: number | undefined): void {
    const boost = boostOf(player.car);
    write(this.#name, player.name);
    write(this.#value, away ?? (showValue ? boost : undefined) ?? "");
    setVar(this.#fill, "transform", `scaleY(${(boost ?? 0) / 100})`);
    this.node.classList.toggle("out", away !== undefined);
    this.node.classList.toggle("followed", followed);
  }
}
