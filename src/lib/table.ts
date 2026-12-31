/** Lists of players, with their numbers and their boost. */

import {
  choice,
  choices,
  defineElement,
  number,
  toggle,
  type ElementDefinition,
} from "@bakingcore/overlay-elements";
import type { Match, Player } from "@bakingcore/sdk";
import { h, setVar, write } from "./dom.ts";
import { columnNames, statNames, teamChoices, teamName } from "./labels.ts";
import { live } from "./live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "./look.ts";
import { boostOf, playersOf, resolveSide, sides, type Side, type Stat } from "./match.ts";
import { say, t } from "./text.ts";

/** What differs between the elements that use this list. */
interface Defaults {
  team: "both" | "blue";
  stats: Stat[];
  header: boolean;
  onlyKnown: boolean;
}

/** The lines of players. Sizes are in `--u`, and `--row` is the height of a line. */
export const LINES = `
  .panel { flex: none; }
  .line { display: flex; align-items: center; position: relative; height: var(--row); padding: 0 calc(22 * var(--u)); }
  .line.head { height: calc(0.6 * var(--row)); background: var(--team); color: var(--on-team); }
  .head .name { font-size: calc(30 * var(--u)); text-transform: uppercase; letter-spacing: 0.04em; }
  .head .stat { font-size: calc(21 * var(--u)); font-weight: 600; }
  .line.player { border-left: calc(8 * var(--u)) solid var(--team); }
  .line.followed { background: color-mix(in srgb, var(--team) 38%, transparent); }
  .name { flex: 1; font-size: calc(38 * var(--u)); }
  .stat { width: calc(94 * var(--u)); text-align: center; font-size: calc(36 * var(--u)); }
  .boost { width: calc(86 * var(--u)); text-align: right; font-size: calc(40 * var(--u)); font-weight: 800; }
  .bar {
    position: absolute; left: 0; right: 0; bottom: 0; height: calc(12 * var(--u));
    background: color-mix(in srgb, var(--text) 14%, transparent);
  }
  .fill { width: 100%; height: 100%; background: var(--team); transform-origin: left; transition: transform 0.1s linear; }
  .out .name, .out .stat { opacity: 0.45; }
  .mirror .line { flex-direction: row-reverse; }
  .mirror .name { text-align: right; }
  .mirror .boost { text-align: left; }
  .mirror .line.player { border-left: 0; border-right: calc(8 * var(--u)) solid var(--team); }
  .mirror .fill { transform-origin: right; }
`;

/** `--row` follows the box and the number of lines. */
const CSS = `
  .root {
    --gap: min(2cqh, 8px);
    --row: calc((100cqh - (var(--blocks) - 1) * var(--gap)) / (var(--lines) + 0.6 * var(--heads)));
    --u: min(var(--row) / 100, 0.19cqw);
    display: flex; flex-direction: column; gap: var(--gap);
  }
  ${LINES}
`;

export const tableSettings = (defaults: Defaults) => ({
  team: choice(
    defaults.team,
    { both: t("Both", "Les deux"), ...teamChoices },
    { label: t("Team", "Équipe") },
  ),
  stats: choices(defaults.stats, statNames, { label: t("Numbers", "Statistiques") }),
  boost: toggle(true, {
    label: t("Show the boost", "Afficher le boost"),
    help: t(
      "While you play, the game only gives your own.",
      "Quand vous jouez, le jeu ne donne que le vôtre.",
    ),
  }),
  showValue: toggle(true, { label: t("Show the boost as a number", "Afficher le boost en chiffres"), when: { boost: true } }),
  onlyKnown: toggle(defaults.onlyKnown, {
    label: t("Hide players whose boost is unknown", "Masquer les joueurs au boost inconnu"),
    when: { boost: true },
  }),
  order: choice(
    "game",
    { game: t("As in the game", "Comme dans le jeu"), score: t("Best score first", "Meilleur score d’abord") },
    { label: t("Order", "Ordre") },
  ),
  header: toggle(defaults.header, { label: t("Show the titles", "Afficher les titres") }),
  followed: toggle(true, {
    label: t("Highlight the player on camera", "Surligner le joueur à la caméra"),
  }),
  mirror: toggle(false, { label: t("Right to left", "De droite à gauche") }),
  rows: number(3, {
    label: t("Lines per team", "Lignes par équipe"),
    help: t(
      "Keeps the same size for matches with fewer players.",
      "Garde la même taille quand il y a moins de joueurs.",
    ),
    min: 1,
    max: 8,
  }),
  ...look,
  ...teamColors,
});

export function playerTable(defaults: Defaults): ElementDefinition<ReturnType<typeof tableSettings>> {
  return defineElement({
    props: tableSettings(defaults),

    mount(root, ctx) {
      const box = createRoot(root, "table", CSS);
      const blocks = { blue: new Block("blue"), orange: new Block("orange") };
      box.append(blocks.blue.node, blocks.orange.node);

      return live(
        ctx,
        (match, props) => {
          if (!match) {
            box.hidden = true;
            return;
          }
          applyLook(box, props);
          applyTeamColors(box, props, match);
          box.classList.toggle("mirror", props.mirror);

          const wanted = props.team === "both" ? sides : [resolveSide(match, props.team)];
          let lines = 0;
          let count = 0;
          for (const side of sides) {
            const players = wanted.includes(side)
              ? playersOf(match, side, props.order).filter(
                  ({ car }) => !props.boost || !props.onlyKnown || boostOf(car) !== undefined,
                )
              : [];
            const block = blocks[side];
            block.node.hidden = players.length === 0;
            if (players.length === 0) continue;
            count++;
            lines += Math.max(players.length, props.rows);
            block.paint(match, players, {
              stats: props.stats,
              boost: props.boost,
              value: props.showValue,
              titles: props.header
                ? {
                    name: teamName(match, side, ctx.language),
                    stats: props.stats.map((stat) => say(ctx.language, columnNames[stat])),
                  }
                : undefined,
              followed: props.followed ? match.target?.shortcut : undefined,
            });
          }
          setVar(box, "--blocks", String(Math.max(count, 1)));
          setVar(box, "--lines", String(Math.max(lines, 1)));
          setVar(box, "--heads", String(props.header ? count : 0));
          box.hidden = count === 0;
        },
        { maxRate: 20 },
      );
    },
  });
}

export interface Options {
  stats: readonly Stat[];
  boost: boolean;
  /** The number of the boost, besides its bar. */
  value: boolean;
  titles: { name: string; stats: string[] } | undefined;
  followed: number | undefined;
}

/** The players of one team. */
export class Block {
  readonly node = h("div", "panel");
  #lines: Line[] = [];
  #layout = "";

  constructor(side: Side) {
    applySide(this.node, side);
  }

  paint(match: Match, players: Player[], options: Options): void {
    const { stats, boost, value, titles, followed } = options;
    // Lines are only made again when there are others to show.
    const layout = JSON.stringify([players.length, stats, boost, value, titles]);
    if (layout !== this.#layout) {
      this.#layout = layout;
      this.#lines = players.map(() => new Line(stats.length, boost, value));
      const head = titles && [
        h(
          "div",
          "line head",
          h("div", "name cut", titles.name),
          ...titles.stats.map((title) => h("div", "stat cut", title)),
          ...(boost && value ? [h("div", "boost")] : []),
        ),
      ];
      this.node.replaceChildren(...(head ?? []), ...this.#lines.map(({ node }) => node));
    }
    for (const [index, player] of players.entries()) {
      this.#lines[index]?.paint(player, stats, player.shortcut === followed, match.phase !== "podium");
    }
  }
}

class Line {
  readonly node: HTMLElement;
  readonly #name = h("div", "name cut");
  readonly #stats: HTMLElement[];
  readonly #boost = h("div", "boost");
  readonly #fill = h("div", "fill");
  readonly #bar = h("div", "bar", this.#fill);

  constructor(stats: number, boost: boolean, value: boolean) {
    this.#stats = Array.from({ length: stats }, () => h("div", "stat"));
    this.node = h("div", "line player", this.#name, ...this.#stats);
    if (boost && value) this.node.append(this.#boost);
    if (boost) this.node.append(this.#bar);
  }

  paint(player: Player, stats: readonly Stat[], followed: boolean, playing: boolean): void {
    write(this.#name, player.name);
    for (const [index, stat] of stats.entries()) {
      write(this.#stats[index] as HTMLElement, player.stats[stat]);
    }
    const boost = boostOf(player.car);
    write(this.#boost, boost ?? "");
    this.#bar.hidden = boost === undefined;
    setVar(this.#fill, "transform", `scaleX(${(boost ?? 0) / 100})`);
    this.node.classList.toggle("followed", followed);
    this.node.classList.toggle("out", playing && "value" in player.car && player.car.value.demolished);
  }
}
