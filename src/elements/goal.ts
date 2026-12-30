import { choice, defineElement, number, text, toggle } from "@bakingcore/overlay-elements";
import type { Goal, Match } from "@bakingcore/sdk";
import { animate, fit, h, leave, write } from "../lib/dom.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { formatSpeed, sideOf } from "../lib/match.ts";
import { say, t } from "../lib/text.ts";

const CSS = `
  .root { --u: min(1cqh, 0.22cqw); }
  .panel { height: 100%; display: flex; }
  .title {
    display: grid; place-items: center; padding: 0 calc(28 * var(--u)); white-space: nowrap;
    background: var(--team); color: var(--on-team);
    font-size: calc(54 * var(--u)); font-weight: 900; font-style: italic; text-transform: uppercase;
  }
  .who { flex: 1; min-width: 0; align-self: center; padding: 0 calc(26 * var(--u)); }
  .scorer { font-size: calc(38 * var(--u) * var(--fit, 1)); font-weight: 800; }
  .assist { font-size: calc(20 * var(--u) * var(--fit, 1)); font-weight: 600; opacity: 0.8; }
  .speed { align-self: center; padding-right: calc(28 * var(--u)); font-size: calc(26 * var(--u)); white-space: nowrap; }
`;

const HIDDEN: Record<"slide" | "fade" | "zoom", Keyframe> = {
  slide: { opacity: 0, transform: "translateX(-12%)" },
  fade: { opacity: 0 },
  zoom: { opacity: 0, transform: "scale(0.7)" },
};

/** Shown in the editor, where there may be no goal for a long time. */
const EXAMPLE: Goal = {
  scorer: { shortcut: 1, name: "Comet", team: 0 },
  assister: { shortcut: 2, name: "Quasar", team: 0 },
  lastTouch: null,
  speed: 112,
  roundSeconds: 38,
  location: { x: 0, y: 0, z: 0 },
};

export default defineElement({
  props: {
    title: text("", {
      label: t("Title", "Titre"),
      placeholder: t("Goal!", "But !"),
    }),
    at: choice(
      "goal",
      {
        goal: t("At the goal", "Au moment du but"),
        replay: t("During its replay", "Pendant son replay"),
      },
      { label: t("Appears", "Apparaît") },
    ),
    seconds: number(5, {
      label: t("Duration", "Durée"),
      min: 1,
      max: 30,
      step: 0.5,
      unit: "s",
      when: { at: "goal" },
    }),
    entrance: choice(
      "slide",
      { slide: t("Slide", "Glissement"), fade: t("Fade", "Fondu"), zoom: t("Zoom", "Zoom") },
      { label: t("Entrance", "Apparition") },
    ),
    assist: toggle(true, { label: t("Show the assist", "Afficher la passe") }),
    speed: toggle(true, { label: t("Show the speed of the shot", "Afficher la vitesse du tir") }),
    unit: choice(
      "kmh",
      { kmh: "km/h", mph: "mph" },
      { label: t("Unit", "Unité"), when: { speed: true } },
    ),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "goal", CSS);
    const title = h("div", "title");
    const scorer = h("div", "scorer cut");
    const assist = h("div", "assist cut");
    const speed = h("div", "speed");
    box.append(h("div", "panel", title, h("div", "who", scorer, assist), speed));

    let { props } = ctx;
    let match: Match | null = null;
    /** Kept until its replay. */
    let last: Goal | undefined;
    /** In the editor, there is always one: its own moment, if any, is up to its layer. */
    const usual = () => (ctx.preview ? EXAMPLE : undefined);
    let goal: Goal | undefined = usual();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const paint = () => {
      box.hidden = !goal;
      if (!goal) return;
      applyLook(box, props);
      applyTeamColors(box, props, match);
      applySide(box, sideOf(goal.scorer?.team));
      write(title, props.title || say(ctx.language, t("Goal!", "But !")));
      write(scorer, goal.scorer?.name ?? "");
      const by = props.assist ? goal.assister?.name : undefined;
      write(assist, by ? say(ctx.language, t(`Assist by ${by}`, `Passe de ${by}`)) : "");
      speed.hidden = !props.speed || goal.speed <= 0;
      write(speed, formatSpeed(goal.speed, props.unit));
      fit(scorer, 0.5);
      fit(assist, 0.5);
    };

    const hide = async () => {
      const shown = goal;
      await leave(box, HIDDEN[props.entrance]);
      // Another goal may have come during the animation.
      if (ctx.signal.aborted || goal !== shown) return;
      goal = usual();
      paint();
    };

    paint();
    // For the colours of the teams, and for the replay.
    ctx.game.onState(
      (state) => {
        match = state.match;
        if (props.at === "replay") {
          const now = match?.phase === "goalReplay" ? last : undefined;
          if ((now ?? usual()) !== goal) {
            goal = now ?? usual();
            paint();
          }
        }
        if (goal) paint();
      },
      { maxRate: 2 },
    );
    ctx.game.onEvent((event) => {
      if (event.type !== "goalScored" || event.inReplay) return;
      last = event.data;
      if (props.at === "replay") return;
      goal = event.data;
      paint();
      animate(box, [HIDDEN[props.entrance], {}], 450);
      clearTimeout(timer);
      timer = setTimeout(() => void hide(), props.seconds * 1000);
    });
    ctx.signal.addEventListener("abort", () => clearTimeout(timer));

    return {
      update(next) {
        props = next;
        paint();
      },
    };
  },
});
