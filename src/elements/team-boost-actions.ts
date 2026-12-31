import { choice, choices, defineElement, number, toggle } from "@bakingcore/overlay-elements";
import type { Match, Player, PlayerRef } from "@bakingcore/sdk";
import { BADGES, Badges, badgeNames, badgeWords, type Badge } from "../lib/badges.ts";
import { h, setVar, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot } from "../lib/look.ts";
import { actionOf, boostOf, playersOf, resolveSide, sides, type Side } from "../lib/match.ts";
import { Block, LINES, tableSettings } from "../lib/table.ts";
import { say, t } from "../lib/text.ts";

const CSS = `
  .root {
    --gap: min(3cqh, 10px);
    --row: calc((100cqh - (var(--lines) - 1) * var(--gap)) / var(--lines));
    --u: min(var(--row) / 100, 0.178cqw);
    display: flex; flex-direction: column; gap: var(--gap);
  }
  .root.lines { --gap: min(2cqh, 8px); --row: calc((100cqh - (var(--blocks) - 1) * var(--gap)) / var(--lines)); }
  .team { flex: none; display: flex; align-items: flex-start; }
  /* The rest is for two badges, or one with its word. */
  .team .panel { width: min(430 * var(--u), 100cqw - 190 * var(--u)); }
  .beside .badge:nth-child(n + 3) { display: none; }
  .beside { flex: 1; min-width: 0; margin-left: calc(12 * var(--u)); }
  /* Themes that leave a gap above each line set --drop. */
  .beside .badges { height: var(--row); padding-top: calc(var(--drop, 0) * var(--u)); }
  .beside .badge { flex: 0 1 auto; min-width: calc(62 * var(--u)); }
  .beside .badge .word { padding-right: calc(14 * var(--u)); }
  .beside .badge:not(:only-child) .word { display: none; }
  .mirror .team { flex-direction: row-reverse; }
  .mirror .beside { margin: 0 calc(12 * var(--u)) 0 0; }
  ${LINES}
  .row { flex: none; display: flex; align-items: center; height: var(--row); }
  .dial { position: relative; z-index: 1; flex: none; width: calc(100 * var(--u)); height: calc(100 * var(--u)); }
  .dial svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .dial circle { fill: none; stroke-linecap: round; transform: rotate(-90deg); transform-origin: center; }
  .dial .disc { fill: var(--background); }
  .dial .track { stroke: color-mix(in srgb, var(--text) 18%, transparent); stroke-width: 9; }
  .dial .level { stroke: var(--team); stroke-width: 9; transition: stroke-dasharray 0.1s linear; }
  .value { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(35 * var(--u)); font-weight: 800; }
  .plate {
    flex: 0 1 calc(300 * var(--u)); min-width: 0; height: calc(66 * var(--u)); display: flex; align-items: center;
    margin: 0 calc(12 * var(--u)) 0 calc(-26 * var(--u)); padding: 0 calc(18 * var(--u)) 0 calc(42 * var(--u));
    background: linear-gradient(90deg, color-mix(in srgb, var(--team) 75%, transparent), var(--background) 70%);
    border-radius: 0 var(--radius) var(--radius) 0; font-size: calc(36 * var(--u));
  }
  .followed .plate { box-shadow: inset 0 calc(-5 * var(--u)) 0 var(--text); }
  .out .dial, .out .plate { filter: grayscale(1); opacity: 0.55; }
  .mirror .row, .mirror .badges, .mirror .plate { flex-direction: row-reverse; }
  .mirror .plate {
    margin: 0 calc(-26 * var(--u)) 0 calc(12 * var(--u)); padding: 0 calc(42 * var(--u)) 0 calc(18 * var(--u));
    background: linear-gradient(270deg, color-mix(in srgb, var(--team) 75%, transparent), var(--background) 70%);
    border-radius: var(--radius) 0 0 var(--radius);
  }
  ${BADGES}
`;

const { stats, boost, header, showValue, onlyKnown, ...shared } = tableSettings({
  team: "blue",
  stats: [],
  header: false,
  // Actions are known even when the boost is not.
  onlyKnown: false,
});
const { when, ...known } = onlyKnown;

/** In the editor, until something happens: badges for each line. */
const EXAMPLES: Badge[][] = [["goal"], ["save", "demolition"], ["demolished"], ["assist"]];

/** Another version of `team-boost`: they share the names of their settings. */
export default defineElement({
  props: {
    actions: choices(["goal", "assist", "save", "demolition", "demolished"], badgeNames, {
      label: t("Actions next to the player", "Actions à côté du joueur"),
    }),
    seconds: number(5, {
      label: t("Duration of an action", "Durée d’une action"),
      min: 1,
      max: 60,
      unit: "s",
    }),
    words: toggle(true, {
      label: t("Name the last action", "Nommer la dernière action"),
      help: t(
        "For a demolition, the name of the other player.",
        "Pour une démolition, le nom de l’autre joueur.",
      ),
    }),
    gauge: choice(
      "theme",
      { theme: t("As in the theme", "Comme le thème"), ring: t("Ring", "Cercle") },
      { label: t("Shape of the boost", "Forme du boost") },
    ),
    showValue: { ...showValue, when: {} },
    ...shared,
    onlyKnown: known,
  },

  mount(root, ctx) {
    const box = createRoot(root, ["table", "actions"], CSS);
    const teams = { blue: new Team("blue"), orange: new Team("orange") };
    const rows = new Map<number, Row>();
    let { props } = ctx;
    /** Only in the editor, as long as nothing happens. */
    let examples = ctx.preview;

    const rowOf = (shortcut: number): Row => {
      let row = rows.get(shortcut);
      if (!row) rows.set(shortcut, (row = new Row()));
      return row;
    };
    const wordFor = (badge: Badge, other?: string) => {
      if (!props.words) return "";
      if (badge === "demolition" || badge === "demolished") return other ?? "";
      return say(ctx.language, badgeWords[badge]);
    };
    const clear = () => rows.forEach(({ badges }) => badges.clear());
    ctx.signal.addEventListener("abort", clear);

    const add = (player: PlayerRef | null, badge: Badge, other?: string) => {
      if (!player || !props.actions.includes(badge)) return;
      if (examples) {
        examples = false;
        clear();
      }
      rowOf(player.shortcut).badges.add(badge, wordFor(badge, other), props.seconds, () => {
        if (ctx.preview) examples = [...rows.values()].every(({ badges }) => badges.empty);
      });
    };
    ctx.game.onEvent((event) => {
      if (event.type === "matchStarted" || event.type === "matchLeft") clear();
      if (event.type !== "statEarned" || event.inReplay) return;
      const { stat, player, other } = event.data;
      const action = actionOf(stat);
      if (action === "demolition") {
        add(player, "demolition", other?.name);
        add(other, "demolished", player?.name);
      } else if (action === "goal" || action === "assist" || action === "save") {
        add(player, action);
      }
    });

    const showExamples = (players: Player[], some: boolean) => {
      for (const [index, player] of players.entries()) {
        const wanted = (EXAMPLES[index % EXAMPLES.length] ?? []).filter(
          (badge) => some && props.actions.includes(badge),
        );
        rowOf(player.shortcut).showExamples(wanted.map((badge) => [badge, wordFor(badge, "Ember")]));
      }
    };

    const paint = (match: Match | null) => {
      const wanted = !match ? [] : props.team === "both" ? sides : [resolveSide(match, props.team)];
      const shown: Player[] = [];
      const blocks: HTMLElement[] = [];
      let lines = 0;
      for (const side of wanted) {
        const players = playersOf(match as Match, side, props.order).filter(
          ({ car }) => !props.onlyKnown || boostOf(car) !== undefined,
        );
        if (players.length > 0) lines += Math.max(players.length, props.rows);
        if (props.gauge === "ring") {
          for (const player of players) {
            rowOf(player.shortcut).paint(player, side, {
              followed: props.followed && player.shortcut === match?.target?.shortcut,
              playing: match?.phase !== "podium",
              value: props.showValue,
            });
          }
        } else if (players.length > 0) {
          teams[side].block.paint(match as Match, players, {
            stats: [],
            boost: true,
            value: props.showValue,
            titles: undefined,
            followed: props.followed ? match?.target?.shortcut : undefined,
          });
          place(teams[side].beside, players.map(({ shortcut }) => rowOf(shortcut).badges.node));
          blocks.push(teams[side].node);
        }
        // Not in the middle of the match, where they would look like real ones.
        if (examples) showExamples(players, match?.phase === "goal");
        shown.push(...players);
      }
      const ring = props.gauge === "ring";
      place(box, ring ? shown.map(({ shortcut }) => rowOf(shortcut).ring()) : blocks);
      box.hidden = shown.length === 0;
      if (box.hidden) return;
      applyLook(box, props);
      applyTeamColors(box, props, match);
      box.classList.toggle("mirror", props.mirror);
      box.classList.toggle("lines", !ring);
      setVar(box, "--lines", String(lines));
      setVar(box, "--blocks", String(Math.max(blocks.length, 1)));
    };

    return live(
      ctx,
      (match, next) => {
        props = next;
        paint(match);
      },
      { maxRate: 20 },
    );
  },
});

/** Moving nodes for nothing would restart their animations. */
function place(parent: HTMLElement, nodes: HTMLElement[]): void {
  if (nodes.length !== parent.childElementCount || nodes.some((node, i) => node !== parent.children[i])) {
    parent.replaceChildren(...nodes);
  }
}

/** The same lines as without the actions, that come beside them. */
class Team {
  readonly block: Block;
  readonly beside = h("div", "beside");
  readonly node: HTMLElement;

  constructor(side: Side) {
    this.block = new Block(side);
    this.node = h("div", "team", this.block.node, this.beside);
  }
}

/** The badges of a player and, for the ring, their whole line. */
class Row {
  readonly badges = new Badges();
  readonly #value = h("div", "value");
  readonly #name = h("div", "cut");
  readonly #dial = h("div", "dial");
  readonly #level: SVGElement;
  readonly #node = h("div", "row", this.#dial, h("div", "plate", this.#name));
  #examples = "";

  constructor() {
    // The circle is 100 long, so that lengths are percentages.
    this.#dial.innerHTML = `
      <svg viewBox="0 0 100 100">
        <circle class="disc" cx="50" cy="50" r="49" />
        <circle class="track" cx="50" cy="50" r="41" />
        <circle class="level" cx="50" cy="50" r="41" pathLength="100" />
      </svg>`;
    this.#level = this.#dial.querySelector(".level") as SVGElement;
    this.#dial.append(this.#value);
  }

  ring(): HTMLElement {
    // The badges may still be beside the lines.
    if (this.badges.node.parentElement !== this.#node) this.#node.append(this.badges.node);
    return this.#node;
  }

  paint(player: Player, side: Side, { followed, playing, value }: { followed: boolean; playing: boolean; value: boolean }): void {
    applySide(this.#node, side);
    write(this.#name, player.name);
    const boost = boostOf(player.car);
    write(this.#value, (value ? boost : undefined) ?? "");
    // A round end shows even when the length is zero.
    setVar(this.#level, "visibility", boost ? "visible" : "hidden");
    setVar(this.#level, "stroke-dasharray", `${boost ?? 0} 100`);
    this.#node.classList.toggle("followed", followed);
    this.#node.classList.toggle("out", playing && "value" in player.car && player.car.value.demolished);
  }

  showExamples(badges: [Badge, string][]): void {
    const key = JSON.stringify(badges);
    if (key === this.#examples && this.badges.empty === (badges.length === 0)) return;
    this.#examples = key;
    this.badges.clear();
    for (const [badge, word] of badges) this.badges.add(badge, word);
  }
}
