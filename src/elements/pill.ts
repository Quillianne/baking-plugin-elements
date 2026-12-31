import { choice, choices, defineElement, number, toggle } from "@bakingcore/overlay-elements";
import type { Goal, Match, Player } from "@bakingcore/sdk";
import { BAR, compare, createBar, measureNames, Turn } from "../lib/compare.ts";
import { bump, fit, h, setVar, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { boostOf, formatClock, formatSpeed, playersOf, sideOf, sides, teamOf, type Side } from "../lib/match.ts";
import { watchFigures } from "../lib/others.ts";
import { Respawns } from "../lib/respawn.ts";
import { say, t } from "../lib/text.ts";

/** `--u` is a pixel when the box has its usual width. */
const CSS = `
  .root { --u: calc(100cqw / var(--width)); position: relative; }
  .pill {
    position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); overflow: hidden;
    width: calc(var(--width) * var(--u)); height: calc(var(--height) * var(--u)); border-radius: calc(52 * var(--u)); background: var(--background);
    transition: width 0.5s cubic-bezier(0.3, 1.2, 0.4, 1), height 0.5s cubic-bezier(0.3, 1.2, 0.4, 1), border-radius 0.5s;
  }
  .top .pill { bottom: auto; top: 0; }
  .view { position: absolute; left: 0; right: 0; opacity: 0; transition: opacity 0.2s; pointer-events: none; }
  .view.on { opacity: 1; transition: opacity 0.3s 0.2s; }
  .play { bottom: 0; height: calc(112 * var(--u)); display: flex; align-items: center; justify-content: space-between; padding: 0 calc(44 * var(--u)); }
  .players { flex: 1; min-width: 0; display: flex; gap: calc(26 * var(--u)); }
  .players.orange { justify-content: flex-end; }
  .one { flex: 0 1 calc(150 * var(--u)); min-width: 0; font-size: calc(20 * var(--u)); font-weight: 500; opacity: 0.85; }
  .one.followed { opacity: 1; font-weight: 700; }
  .who { display: flex; justify-content: space-between; align-items: baseline; gap: calc(8 * var(--u)); }
  .value { font-size: calc(22 * var(--u)); opacity: 0.65; }
  .track { height: calc(8 * var(--u)); margin-top: calc(9 * var(--u)); border-radius: 99px; background: color-mix(in srgb, var(--text) 14%, transparent); overflow: hidden; }
  .level { height: 100%; border-radius: 99px; background: var(--team); transform-origin: left; transition: transform 0.1s linear; }
  /* With four players, names need the whole width. */
  .players:has(> :nth-child(4)) { gap: calc(18 * var(--u)); }
  .players:has(> :nth-child(4)) .one { display: grid; grid-template-columns: 1fr auto; align-items: center; column-gap: calc(8 * var(--u)); }
  .players:has(> :nth-child(4)) .who { display: contents; }
  .players:has(> :nth-child(4)) .cut { grid-column: 1 / -1; }
  .players:has(> :nth-child(4)) .value { order: 1; font-size: calc(18 * var(--u)); }
  .players:has(> :nth-child(4)) .track { margin: 0; }
  .middle { flex: none; width: calc(430 * var(--u)); display: flex; align-items: center; justify-content: center; gap: calc(28 * var(--u)); }
  .goals { min-width: calc(60 * var(--u)); text-align: center; font-size: calc(60 * var(--u)); font-weight: 700; color: color-mix(in srgb, var(--team) 80%, #fff); }
  .clock { font-size: calc(42 * var(--u)); }
  .info { bottom: calc(112 * var(--u)); height: calc(96 * var(--u)); display: grid; align-items: end; padding: 0 calc(58 * var(--u)); --text-mark: transparent; }
  .info .bar { --u: calc(100cqw / var(--width) * 10.8); grid-template-columns: auto 1fr auto; column-gap: calc(3 * var(--u)); row-gap: calc(1 * var(--u)); }
  .info .bar > .count { grid-row: 1 / 3; font-size: calc(4.8 * var(--u)); font-weight: 700; color: color-mix(in srgb, var(--team) 80%, #fff); }
  .info .rail { gap: calc(0.5 * var(--u)); border-radius: 99px; height: calc(1.7 * var(--u)); }
  .goal { inset: 0; display: flex; align-items: center; justify-content: space-between; gap: calc(40 * var(--u)); padding: 0 calc(80 * var(--u)); color: var(--on-team); background: linear-gradient(100deg, color-mix(in srgb, var(--team) 75%, #000), var(--team) 55%, color-mix(in srgb, var(--team) 65%, #fff)); }
  .goal .word { font-size: calc(190 * var(--u)); font-weight: 800; letter-spacing: -0.03em; white-space: nowrap; }
  .goal .by { flex: 1; min-width: 0; text-align: right; }
  .goal .scorer { font-size: calc(82 * var(--u) * var(--fit, 1)); font-weight: 700; white-space: nowrap; line-height: 1.15; }
  .goal .assist { font-size: calc(28 * var(--u)); font-weight: 500; }
  .goal .detail { margin-top: calc(14 * var(--u)); font-size: calc(36 * var(--u)); }
  .replay { inset: 0; display: flex; align-items: center; gap: calc(30 * var(--u)); padding: 0 calc(48 * var(--u)); border: calc(6 * var(--u)) solid var(--team); border-radius: calc(52 * var(--u)); font-size: calc(22 * var(--u)); }
  .replay .word { display: flex; align-items: center; gap: calc(16 * var(--u)); font-size: calc(26 * var(--u)); font-weight: 600; }
  .replay .word::before { content: ""; width: calc(18 * var(--u)); height: calc(18 * var(--u)); border-radius: 50%; background: #ff4d4d; }
  .replay .scorer { flex: 1; min-width: 0; text-align: center; font-size: calc(46 * var(--u) * var(--fit, 1)); font-weight: 700; color: color-mix(in srgb, var(--team) 80%, #fff); white-space: nowrap; }
  .replay .detail { font-size: calc(32 * var(--u)); }
`;

/** In pixels of a full HD screen. */
const WIDTH = { all: 1560, short: 520 };
const HEIGHT = { play: 112, info: 212, goal: 330, replay: 124 };

const EXAMPLE: Goal = {
  scorer: { shortcut: 1, name: "Comet", team: 0 },
  assister: { shortcut: 2, name: "Quasar", team: 0 },
  lastTouch: null,
  speed: 112,
  roundSeconds: 38,
  location: { x: 0, y: 5120, z: 300 },
};

/** The whole match in a single shape that grows and shrinks. */
export default defineElement({
  props: {
    players: toggle(true, { label: t("Show the players", "Afficher les joueurs") }),
    showValue: toggle(true, {
      label: t("Show the boost as a number", "Afficher le boost en chiffres"),
      when: { players: true },
    }),
    goal: toggle(true, { label: t("Open for a goal", "S’ouvrir pour un but") }),
    replay: toggle(true, { label: t("Name the scorer in the replay", "Nommer le buteur pendant le replay") }),
    info: toggle(true, { label: t("Show a number from time to time", "Montrer une statistique de temps en temps"), when: { players: true } }),
    measures: choices(["possession", "boost", "shots"], measureNames, {
      label: t("Numbers, in turn", "Statistiques, à tour de rôle"),
      help: t(
        "Boost, speed and possession need the Replays plugin.",
        "Le boost, la vitesse et la possession demandent le plugin Replays.",
      ),
      when: { players: true, info: true },
    }),
    every: number(45, { label: t("One every", "Une toutes les"), min: 5, max: 600, unit: "s", when: { players: true, info: true } }),
    seconds: number(8, { label: t("Duration", "Durée"), min: 2, max: 60, unit: "s", when: { players: true, info: true } }),
    anchor: choice(
      "bottom",
      { bottom: t("Bottom", "Bas"), top: t("Top", "Haut") },
      { label: t("Stays at the", "Reste en") },
    ),
    unit: choice("kmh", { kmh: "km/h", mph: "mph" }, { label: t("Unit", "Unité") }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "pill", BAR + CSS);
    const lists = { blue: new List("blue"), orange: new List("orange") };
    const goals = { blue: h("div", "goals"), orange: h("div", "goals") };
    for (const side of sides) {
      goals[side].append(h("span"));
      applySide(goals[side], side);
    }
    const clock = h("div", "clock");
    const info = h("div", "view info");
    const play = h("div", "view play", lists.blue.node, h("div", "middle", goals.blue, clock, goals.orange), lists.orange.node);
    const goalWord = h("div", "word", say(ctx.language, t("Goal!", "But !")));
    const open = { scorer: h("div", "scorer"), assist: h("div", "assist"), detail: h("div", "detail") };
    const goalView = h("div", "view goal", goalWord, h("div", "by", open.scorer, open.assist, open.detail));
    const again = { scorer: h("div", "scorer"), assist: h("div", "assist"), detail: h("div", "detail") };
    const replayView = h("div", "view replay", h("div", "word", "Replay"), again.scorer, again.assist, again.detail);
    const pill = h("div", "pill", info, play, goalView, replayView);
    box.append(pill);

    const respawns = new Respawns();
    const figures = watchFigures(ctx);
    const turn = new Turn();
    let last: Goal | undefined;
    let shownKey: string | undefined;
    ctx.game.onEvent((event) => {
      if (event.type === "goalScored" && !event.inReplay) last = event.data;
      if (event.type === "matchStarted" || event.type === "matchLeft") last = undefined;
    });

    return live(
      ctx,
      (match, props) => {
        const over = match?.phase === "ended" || match?.phase === "podium";
        box.hidden = !match || over;
        if (!match || over) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        box.classList.toggle("top", props.anchor === "top");

        const goal = last ?? (ctx.preview ? EXAMPLE : undefined);
        const state =
          goal && props.goal && match.phase === "goal" ? "goal"
          : goal && props.replay && match.phase === "goalReplay" ? "replay"
          : "play";
        const index = ctx.preview
          ? undefined
          : turn.now(props.info && props.players && match.phase === "playing", props.every, props.seconds);
        const known = index === undefined ? [] : compare(match, figures(match), props.measures);
        const one = known[(index ?? 0) % Math.max(1, known.length)];
        if (one) info.replaceChildren(createBar(ctx.language, one));

        const width = props.players ? WIDTH.all : WIDTH.short;
        setVar(box, "--width", String(width));
        setVar(pill, "--height", String(state === "play" && one ? HEIGHT.info : HEIGHT[state]));
        setVar(pill, "width", state === "replay" && props.players ? "65%" : "");
        pill.dataset.state = state;
        play.classList.toggle("on", state === "play");
        info.classList.toggle("on", state === "play" && one !== undefined);
        goalView.classList.toggle("on", state === "goal");
        replayView.classList.toggle("on", state === "replay");

        write(clock, formatClock(match.clock));
        for (const side of sides) {
          const count = goals[side].firstElementChild as Element;
          const now = String(teamOf(match, side)?.score ?? 0);
          if (count.textContent !== now) {
            if (shownKey === match.key && now !== "0") bump(count);
            write(count, now);
          }
          lists[side].node.hidden = !props.players;
          if (props.players) lists[side].paint(match, respawns, props.showValue);
        }
        shownKey = match.key;
        if (state !== "play" && goal) paintGoal(match, goal, state === "goal" ? open : again, props.unit);
      },
      { maxRate: 20 },
    );

    function paintGoal(match: Match, goal: Goal, parts: typeof open, unit: "kmh" | "mph"): void {
      applySide(pill, sideOf(goal.scorer?.team));
      write(parts.scorer, goal.scorer?.name ?? "");
      const by = goal.assister?.name;
      write(parts.assist, !by ? "" : parts === again ? by : say(ctx.language, t(`Assist by ${by}`, `Passe déc. de ${by}`)));
      const speed = goal.speed > 0 ? formatSpeed(goal.speed, unit) : "";
      const score = sides.map((side) => teamOf(match, side)?.score ?? 0).join("-");
      write(parts.detail, [speed, ...(parts === open ? [score] : [])].filter(Boolean).join(", "));
      fit(parts.scorer, 0.3);
    }
  },
});

/** The players of one team. */
class List {
  readonly node: HTMLElement;
  #ones: One[] = [];

  constructor(side: Side) {
    this.node = h("div", `players ${side}`);
    applySide(this.node, side);
    this.#side = side;
  }
  readonly #side: Side;

  paint(match: Match, respawns: Respawns, showValue: boolean): void {
    const players = playersOf(match, this.#side, "game");
    if (players.length !== this.#ones.length) {
      this.#ones = players.map(() => new One());
      this.node.replaceChildren(...this.#ones.map(({ node }) => node));
    }
    for (const [index, player] of players.entries()) {
      this.#ones[index]?.paint(player, showValue, player.shortcut === match.target?.shortcut, respawns.left(player));
    }
  }
}

class One {
  readonly #name = h("div", "cut");
  readonly #value = h("div", "value");
  readonly #level = h("div", "level");
  readonly #track = h("div", "track", this.#level);
  readonly node = h("div", "one", h("div", "who", this.#name, this.#value), this.#track);

  paint(player: Player, showValue: boolean, followed: boolean, away: number | undefined): void {
    const boost = boostOf(player.car);
    write(this.#name, player.name);
    write(this.#value, away === undefined ? ((showValue ? boost : undefined) ?? "") : `↻ ${away} s`);
    // The game may hide it.
    this.#track.hidden = boost === undefined;
    setVar(this.#level, "transform", `scaleX(${(boost ?? 0) / 100})`);
    this.node.classList.toggle("followed", followed);
  }
}
