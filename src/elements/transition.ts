import { choice, choices, defineElement, number, text, toggle } from "@bakingcore/overlay-elements";
import type { Goal, Match } from "@bakingcore/sdk";
import { fit, h, write } from "../lib/dom.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { formatSpeed, sideOf, type Side } from "../lib/match.ts";
import { say, t } from "../lib/text.ts";

/**
 * Three sheets cross the box one after the other, and the last one stays behind
 * the words. They are wider than the box, since they can lean.
 */
const CSS = `
  .root { --u: min(1cqh, 0.5625cqw); --lean: 0deg; position: relative; overflow: hidden; }
  .band.root { --u: min(3cqh, 0.5625cqw); }
  .sheet { position: absolute; inset: 0 -25%; transform: skewX(var(--lean)); }
  .sheet > div { width: 100%; height: 100%; }
  .first > div { background: color-mix(in srgb, var(--team) 45%, #fff); }
  .second > div { background: color-mix(in srgb, var(--team) 55%, #000); }
  .third > div { background: linear-gradient(100deg, var(--team), color-mix(in srgb, var(--team) 62%, #000)); }
  .words { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(2 * var(--u)); color: var(--on-team); }
  .word { max-width: 94%; white-space: nowrap; font-size: calc(34 * var(--u) * var(--fit, 1)); font-weight: 900; text-transform: uppercase; }
  .line { max-width: 90%; display: flex; align-items: baseline; gap: calc(3 * var(--u)); font-size: calc(6 * var(--u)); }
  .band .words { flex-direction: row; gap: calc(5 * var(--u)); }
  .band .word { max-width: 60%; font-size: calc(20 * var(--u) * var(--fit, 1)); }
  .speed { opacity: 0.8; white-space: nowrap; }
`;

/** How long the sheets take to come or to go, in milliseconds. Less when it is short. */
const SWEEP = 550;
/** Around a replay, only to hide the cut. */
const SHORT = 1100;

const EXAMPLE: Goal = {
  scorer: { shortcut: 1, name: "Comet", team: 0 },
  assister: { shortcut: 2, name: "Quasar", team: 0 },
  lastTouch: null,
  speed: 112,
  roundSeconds: 38,
  location: { x: 0, y: 0, z: 0 },
};

interface Shown {
  side: Side | undefined;
  word: string;
  goal?: Goal;
}

export default defineElement({
  props: {
    on: choices(
      ["goal", "replay", "back"],
      {
        goal: t("The goal", "Le but"),
        replay: t("The start of its replay", "Le début du replay"),
        back: t("The end of the replay", "La fin du replay"),
      },
      { label: t("Plays at", "Se joue pour") },
    ),
    size: choice(
      "full",
      {
        full: t("Large words, for the whole screen", "Grands mots, pour tout l’écran"),
        band: t("On one line, for a band", "Sur une ligne, pour une bande"),
      },
      { label: t("Layout", "Disposition") },
    ),
    title: text("", { label: t("Word for a goal", "Mot pour un but"), placeholder: t("Goal!", "But !") }),
    replayTitle: text("Replay", { label: t("Word for the replay", "Mot pour le replay") }),
    scorer: toggle(true, { label: t("Show the scorer", "Afficher le buteur") }),
    assist: toggle(false, { label: t("Show the assist", "Afficher la passe décisive") }),
    speed: toggle(true, { label: t("Show the speed of the shot", "Afficher la vitesse du tir") }),
    unit: choice(
      "kmh",
      { kmh: "km/h", mph: "mph" },
      { label: t("Unit", "Unité"), when: { speed: true } },
    ),
    seconds: number(2.6, {
      label: t("Duration for a goal", "Durée pour un but"),
      min: 1.2,
      max: 10,
      step: 0.1,
      unit: "s",
    }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "transition", CSS);
    const sheets = ["first", "second", "third"].map((name) => h("div", `sheet ${name}`, h("div")));
    const word = h("div", "word");
    const scorer = h("div", "scorer cut");
    const speed = h("div", "speed");
    const assist = h("div", "assist cut");
    const line = h("div", "line", scorer, assist, speed);
    const words = h("div", "words", word, line);
    box.append(...sheets, words);

    let { props } = ctx;
    let match: Match | null = null;
    let shown: Shown | undefined;
    /** The team of the last goal gives its colour to the replay. */
    let last: Side | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running: Animation[] = [];

    const goalWord = () => props.title || say(ctx.language, t("Goal!", "But !"));
    const paint = () => {
      box.hidden = !shown;
      applyLook(box, props);
      if (!shown) return;
      const { side, goal } = shown;
      applyTeamColors(box, props, match);
      applySide(box, side);
      box.classList.toggle("band", props.size === "band");
      write(word, shown.word);
      // For themes that repeat it behind.
      word.dataset.word = shown.word;
      write(scorer, (props.scorer && goal?.scorer?.name) || "");
      write(speed, props.speed && goal && goal.speed > 0 ? formatSpeed(goal.speed, props.unit) : "");
      const by = props.assist ? goal?.assister?.name : undefined;
      write(assist, by ? say(ctx.language, t(`Assist by ${by}`, `Passe déc. de ${by}`)) : "");
      assist.hidden = !by;
      line.hidden = !scorer.textContent && !speed.textContent;
      fit(word, 0.2);
    };

    const stop = () => {
      clearTimeout(timer);
      for (const animation of running) animation.cancel();
      running = [];
    };

    const play = (next: Shown, duration: number) => {
      stop();
      shown = next;
      paint();
      const run = (node: Element, frames: Keyframe[]) => {
        const animation = node.animate(frames, { duration, fill: "both" });
        // Cancelling it is not an error.
        animation.finished.catch(() => {});
        running.push(animation);
      };
      const sweep = Math.min(SWEEP, duration * 0.4);
      const step = sweep / 6;
      const at = (ms: number) => Math.min(1, Math.max(0, ms / duration));
      const enter = "cubic-bezier(0.6, 0, 0.2, 1)";
      const place = (x: string) => `translateX(${x}) skewX(var(--lean))`;
      for (const [index, sheet] of sheets.entries()) {
        // They come one after the other, and the last one leaves first.
        const comes = index * step;
        const goes = duration - sweep - index * step;
        run(sheet, [
          { transform: place("-110%"), offset: 0 },
          { transform: place("-110%"), offset: at(comes), easing: enter },
          { transform: place("0"), offset: at(comes + sweep - 2 * step) },
          { transform: place("0"), offset: at(goes), easing: enter },
          { transform: place("110%"), offset: at(goes + sweep) },
          { transform: place("110%"), offset: 1 },
        ]);
      }
      const read = sweep - step;
      run(words, [
        { opacity: 0, transform: "scale(1.7)", offset: 0 },
        { opacity: 0, transform: "scale(1.7)", offset: at(read - 150), easing: "cubic-bezier(0.2, 0.9, 0.2, 1)" },
        { opacity: 1, transform: "scale(1)", offset: at(read + 150) },
        { opacity: 1, transform: "scale(1.06)", offset: at(duration - sweep), easing: enter },
        { opacity: 0, transform: "translateX(60%)", offset: at(duration - sweep / 2) },
        { opacity: 0, transform: "translateX(60%)", offset: 1 },
      ]);
      // OBS may pause animations of a source that is not shown, but not timers.
      timer = setTimeout(() => {
        stop();
        shown = undefined;
        showExample();
        paint();
      }, duration);
    };

    /** In the editor, at the moment of the goal, it stays so that it can be changed. */
    const showExample = () => {
      if (!ctx.preview || running.length > 0) return;
      const goal = match?.phase === "goal" && props.on.includes("goal");
      shown = goal ? { side: "blue", word: goalWord(), goal: EXAMPLE } : undefined;
    };

    ctx.signal.addEventListener("abort", stop);
    paint();
    ctx.game.onState(
      (state) => {
        match = state.match;
        if (!match && shown) {
          stop();
          shown = undefined;
        }
        showExample();
        paint();
      },
      { maxRate: 4 },
    );
    ctx.game.onEvent((event) => {
      if (event.type === "goalScored" && !event.inReplay) {
        last = sideOf(event.data.scorer?.team);
        if (!props.on.includes("goal")) return;
        play({ side: last, word: goalWord(), goal: event.data }, props.seconds * 1000);
      } else if (event.type === "goalReplayStarted" && props.on.includes("replay")) {
        play({ side: last, word: props.replayTitle }, SHORT + 300);
      } else if (event.type === "goalReplayEnded" && props.on.includes("back")) {
        play({ side: last, word: "" }, SHORT);
      }
    });

    return {
      update(next) {
        props = next;
        showExample();
        paint();
      },
    };
  },
});
