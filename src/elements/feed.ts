import { choice, choices, defineElement, number } from "@bakingcore/overlay-elements";
import type { Match, PlayerRef } from "@bakingcore/sdk";
import { animate, h, leave, setVar } from "../lib/dom.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { actionOf, sideOf, type Action } from "../lib/match.ts";
import { say, t } from "../lib/text.ts";

const CSS = `
  .root {
    --gap: min(2cqh, 8px);
    --row: calc((100cqh - (var(--lines) - 1) * var(--gap)) / var(--lines));
    --u: min(var(--row) / 100, 0.22cqw);
    display: flex; flex-direction: column; gap: var(--gap);
  }
  .root.end { justify-content: flex-end; }
  .line {
    flex: none; align-self: flex-start; max-width: 100%; height: var(--row);
    display: flex; align-items: center; gap: calc(18 * var(--u));
    padding: 0 calc(24 * var(--u)); border-left: calc(10 * var(--u)) solid var(--team);
    font-size: calc(40 * var(--u));
  }
  .right .line { align-self: flex-end; }
  .action { flex: none; font-size: 0.8em; font-weight: 600; opacity: 0.75; }
`;

const names: Record<Exclude<Action, "other">, { en: string; fr: string }> = {
  goal: t("Goal", "But"),
  assist: t("Assist", "Passe décisive"),
  save: t("Save", "Arrêt"),
  shot: t("Shot", "Tir cadré"),
  demolition: t("Demolition", "Démolition"),
};

interface Entry {
  action: Action;
  /** As written by the game, in its own language. */
  label: string;
  player: PlayerRef;
  other: PlayerRef | null;
}

const EXAMPLES: Entry[] = [
  {
    action: "save",
    label: "Save",
    player: { shortcut: 4, name: "Falcon", team: 1 },
    other: null,
  },
  {
    action: "demolition",
    label: "Demolition",
    player: { shortcut: 1, name: "Comet", team: 0 },
    other: { shortcut: 5, name: "Ember", team: 1 },
  },
  { action: "goal", label: "Goal", player: { shortcut: 2, name: "Quasar", team: 0 }, other: null },
];

export default defineElement({
  props: {
    actions: choices(
      ["goal", "assist", "save", "demolition"],
      { ...names, other: t("Everything else", "Tout le reste") },
      { label: t("Actions", "Actions") },
    ),
    lines: number(5, { label: t("Lines", "Lignes"), min: 1, max: 20 }),
    seconds: number(6, { label: t("Duration", "Durée"), min: 1, max: 60, unit: "s" }),
    align: choice(
      "left",
      { left: t("Left", "Gauche"), right: t("Right", "Droite") },
      { label: t("Side", "Côté") },
    ),
    from: choice(
      "top",
      { top: t("Top", "Haut"), bottom: t("Bottom", "Bas") },
      { label: t("Start from", "Partir de") },
    ),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "feed", CSS);
    let { props } = ctx;
    let match: Match | null = null;

    const createLine = ({ action, label, player, other }: Entry) => {
      const name = action === "other" ? label : say(ctx.language, names[action]);
      const line = h(
        "div",
        "line panel",
        h("div", "cut", player.name),
        h("div", "action", name),
        ...(other ? [h("div", "cut", other.name)] : []),
      );
      applySide(line, sideOf(player.team));
      return line;
    };
    const paint = () => {
      applyLook(box, props);
      applyTeamColors(box, props, match);
      setVar(box, "--lines", String(props.lines));
      box.className = `root ${props.align}${props.from === "bottom" ? " end" : ""}`;
    };
    /** Only in the editor, as long as nothing happens. */
    const showExamples = () => {
      const lines = EXAMPLES.filter(({ action }) => props.actions.includes(action));
      box.replaceChildren(...lines.slice(-props.lines).map(createLine));
    };

    let examples = ctx.preview;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const clear = () => {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      if (!examples) box.replaceChildren();
    };
    ctx.signal.addEventListener("abort", clear);

    const add = (entry: Entry) => {
      if (examples) {
        examples = false;
        box.replaceChildren();
      }
      const line = createLine(entry);
      box.append(line);
      while (box.childElementCount > props.lines) box.firstElementChild?.remove();
      const outside = { opacity: 0, transform: `translateX(${props.align === "left" ? -30 : 30}%)` };
      animate(line, [outside, {}], 350);
      const timer = setTimeout(async () => {
        timers.delete(timer);
        await leave(line, outside);
        line.remove();
        if (ctx.preview && !ctx.signal.aborted && box.childElementCount === 0) {
          examples = true;
          showExamples();
        }
      }, props.seconds * 1000);
      timers.add(timer);
    };

    paint();
    box.hidden = false;
    if (examples) showExamples();
    ctx.game.onState(
      (state) => {
        match = state.match;
        applyTeamColors(box, props, match);
      },
      { maxRate: 2 },
    );
    ctx.game.onEvent((event) => {
      if (event.type === "matchStarted" || event.type === "matchLeft") clear();
      if (event.type !== "statEarned" || event.inReplay || !event.data.player) return;
      const { stat, label, player, other } = event.data;
      const action = actionOf(stat);
      if (props.actions.includes(action)) add({ action, label, player, other });
    });

    return {
      update(next) {
        props = next;
        paint();
        if (examples) showExamples();
      },
    };
  },
});
