import { choice, defineElement, text, toggle } from "@bakingcore/overlay-elements";
import { BAR, comparePast, createBar } from "../lib/compare.ts";
import { fit, h, write } from "../lib/dom.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { formatClock, sides, type Side } from "../lib/match.ts";
import { createMarks, MARKS } from "../lib/marks.ts";
import { exampleSeries, places, watchScreen, watchSeries } from "../lib/others.ts";
import { say, t } from "../lib/text.ts";

/** `--u` is a hundredth of the height of a 16:9 box. */
const CSS = `
  .root { --u: min(1cqh, 0.5625cqw); }
  .screen {
    position: relative; width: 100%; height: 100%; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    padding: calc(6 * var(--u)) calc(7.4 * var(--u)) calc(5 * var(--u)); text-align: center;
    background:
      radial-gradient(ellipse 60% 90% at 0% 0%, color-mix(in srgb, var(--blue) 45%, transparent), transparent),
      radial-gradient(ellipse 60% 90% at 100% 0%, color-mix(in srgb, var(--orange) 45%, transparent), transparent),
      color-mix(in srgb, var(--background) 96%, #000);
  }
  /* Without a series, everything is in the middle. */
  .alone { justify-content: center; gap: calc(9 * var(--u)); }
  .event { max-width: 100%; }
  .event .name { white-space: nowrap; font-size: calc(5.4 * var(--u) * var(--fit, 1)); text-transform: uppercase; }
  .event .stage { margin-top: calc(1 * var(--u)); font-size: calc(3 * var(--u)); opacity: 0.75; }
  .teams { align-self: stretch; display: flex; align-items: center; gap: calc(2 * var(--u)); }
  .team { flex: 1; min-width: 0; height: calc(19 * var(--u)); display: flex; align-items: center; gap: calc(3 * var(--u)); padding: 0 calc(5 * var(--u)); }
  .teams .team { background: linear-gradient(100deg, var(--team), color-mix(in srgb, var(--team) 60%, #000)); color: var(--on-team); }
  .team.orange { flex-direction: row-reverse; }
  .team .name { flex: 1; min-width: 0; text-align: left; white-space: nowrap; font-size: calc(6.4 * var(--u) * var(--fit, 1)); text-transform: uppercase; }
  .team.orange .name { text-align: right; }
  .logo { flex: none; width: calc(11 * var(--u)); height: calc(11 * var(--u)); object-fit: contain; }
  .score { padding: 0 calc(3 * var(--u)); font-size: calc(10 * var(--u)); font-weight: 900; white-space: nowrap; }
  .marks { align-self: stretch; }
  .marks i { flex: 0 1 calc(8.5 * var(--u)); height: calc(1.7 * var(--u)); }
  .count .word { font-size: calc(3.4 * var(--u)); text-transform: uppercase; opacity: 0.75; }
  .count .time { max-width: 100%; white-space: nowrap; font-size: calc(27 * var(--u)); font-weight: 900; line-height: 1; }
  .count .soon { font-size: calc(11 * var(--u)); font-weight: 900; line-height: 1.1; }
  :where(.alone) .count .time { font-size: calc(36 * var(--u)); }
  .past { align-self: stretch; display: grid; gap: calc(3.4 * var(--u)); }
  .past .which { font-size: calc(2.7 * var(--u)); opacity: 0.8; text-transform: uppercase; }
  .bars { display: grid; grid-template-columns: 1fr 1fr; gap: calc(3.4 * var(--u)) calc(8 * var(--u)); }
  .bar { grid-template-columns: 1fr auto 1fr; row-gap: calc(1 * var(--u)); font-size: calc(4 * var(--u)); }
  .bar > .count { grid-row: 1; text-align: left; }
  .bar > .count.orange { grid-column: 3; text-align: right; }
  .bar .label { font-size: calc(2.4 * var(--u)); text-transform: uppercase; }
  .share { grid-column: 1 / -1; }
  .next { max-width: 100%; min-width: calc(80 * var(--u)); height: calc(7.8 * var(--u)); display: flex; align-items: center; justify-content: center; gap: calc(2.4 * var(--u)); padding: 0 calc(5 * var(--u)); font-size: calc(3.1 * var(--u)); }
  .next .word { opacity: 0.7; text-transform: uppercase; }
  /* The numbers of the last match take the place of the countdown. */
  .numbers .event { align-self: flex-start; max-width: 60%; text-align: left; }
  .numbers > .count { position: absolute; top: calc(5 * var(--u)); right: calc(7.4 * var(--u)); text-align: right; }
  .numbers > .count .word { font-size: calc(2.6 * var(--u)); }
  .numbers > .count .time { font-size: calc(9 * var(--u)); }
  .numbers > .count .soon { font-size: calc(5 * var(--u)); }
`;

export default defineElement({
  props: {
    kind: choice(
      "waiting",
      { waiting: t("Waiting screen", "Écran d’attente"), paused: t("Break", "Pause") },
      { label: t("Screen", "Écran") },
    ),
    title: text("", {
      label: t("Title", "Titre"),
      help: t(
        "Empty for the event of the Tournament plugin.",
        "Vide pour l’événement du plugin Tournoi.",
      ),
    }),
    subtitle: text("", { label: t("Line under the title", "Ligne sous le titre") }),
    before: text("", {
      label: t("Before the time left", "Avant le temps restant"),
      placeholder: t("Back in", "On reprend dans"),
    }),
    soon: text("", {
      label: t("Without a countdown", "Sans compte à rebours"),
      placeholder: t("Back soon", "On revient bientôt"),
    }),
    next: text("", {
      label: t("Next match", "Match suivant"),
      help: t(
        "Empty for the one of the Tournament plugin.",
        "Vide pour celui du plugin Tournoi.",
      ),
    }),
    series: toggle(true, {
      label: t("Show the series", "Afficher la série"),
      help: t("Needs the Tournament plugin.", "Demande le plugin Tournoi."),
    }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "waiting", BAR + MARKS + CSS);
    const event = h("div", "name");
    const stage = h("div", "stage");
    const teams = { blue: createTeam("blue"), orange: createTeam("orange") };
    const score = h("div", "panel score");
    const marks = createMarks();
    const row = h("div", "teams", teams.blue.node, score, teams.orange.node);
    const word = h("div", "word");
    const time = h("div", "time");
    const which = h("div", "which");
    const bars = h("div", "bars");
    const past = h("div", "past", which, bars);
    const next = h("div", "cut");
    const after = h("div", "panel next", h("div", "word", say(ctx.language, t("Next", "Ensuite"))), next);
    const head = h("div", "event", event, stage);
    const screen = h("div", "screen", head, row, marks.node, h("div", "count", word, time), past, after);
    box.append(screen);
    box.hidden = false;

    const tell = (en: string, fr: string) => say(ctx.language, t(en, fr));
    const example = exampleSeries("waiting", {
      event: tell("The Oven Cup", "Coupe du Fournil"),
      stage: tell("Semi-final", "Demi-finale"),
      next: tell("Bagels against Muffins", "Baguettes contre Chouquettes"),
      teams: ["Croissants", "Bretzels"],
    });
    const exampleEnd = Date.now() + 272_000;
    let { props } = ctx;
    let drawn = "";

    const paint = () => {
      applyLook(box, props);
      applyTeamColors(box, props, null);
      const known = lastSeries() ?? (ctx.preview ? example : undefined);
      const series = props.series ? known : undefined;
      const until = lastScreen()?.until ?? (ctx.preview ? exampleEnd : null);
      const left = until === null ? 0 : Math.max(0, Math.ceil((until - Date.now()) / 1000));

      const paused = props.kind === "paused";
      write(event, props.title || (paused ? tell("Break", "Pause") : series?.event) || "");
      const target = series && tell(`first to ${series.firstTo}`, `premier à ${series.firstTo}`);
      const about = series?.stage ? `${series.stage}, ${target}` : (target ?? "");
      write(stage, props.subtitle || about.charAt(0).toUpperCase() + about.slice(1));

      const begun = series !== undefined && series.teams.some(({ wins }) => wins > 0);
      row.hidden = !series;
      score.hidden = !begun;
      marks.paint(begun ? series : undefined);
      const last = series?.matches.findLast(({ numbers }) => numbers !== null);
      const numbers = !paused && series?.betweenMatches === "numbers" && last !== undefined;
      if (series) {
        const at = places(series);
        for (const side of sides) {
          const { name, logo, node } = teams[side];
          const team = series.teams[at[side]];
          write(name, team?.name || (side === "blue" ? tell("Blue", "Bleus") : tell("Orange", "Oranges")));
          logo.hidden = !team?.logo;
          if (team?.logo && logo.src !== team.logo) logo.src = team.logo;
          node.classList.toggle("lost", series.winner !== null && series.winner !== at[side]);
        }
        write(score, sides.map((side) => series.teams[at[side]]?.wins ?? 0).join(" - "));
        const key = JSON.stringify([last, at]);
        if (last && key !== drawn) {
          drawn = key;
          const goals = last.score ? ` : ${last.score[at.blue]} - ${last.score[at.orange]}` : "";
          write(which, `Match ${last.number}${ctx.language.startsWith("fr") ? goals : goals.replace(" :", ":")}`);
          const [blue, orange] = [last.numbers?.teams[at.blue], last.numbers?.teams[at.orange]];
          const all = blue && orange ? comparePast(blue, orange, ["shots", "boost", "saves", "possession"]) : [];
          bars.replaceChildren(...all.map((one) => createBar(ctx.language, one)));
        }
      }
      past.hidden = !numbers;
      screen.classList.toggle("numbers", numbers);
      screen.classList.toggle("alone", !series);

      write(word, left > 0 ? props.before || (begun || paused || !series ? tell("Back in", "On reprend dans") : tell("Starting in", "On commence dans")) : "");
      time.className = left > 0 ? "time" : "soon";
      write(time, left > 0 ? formatClock({ seconds: left, overtime: false }) : props.soon || tell("Back soon", "On revient bientôt"));

      const following = props.next || series?.next || "";
      after.hidden = !following;
      write(next, following);
      fit(event, 0.4);
      for (const side of sides) fit(teams[side].name, 0.4);
    };

    let ready = false;
    const changed = () => {
      if (ready) paint();
    };
    const lastSeries = watchSeries(ctx, changed);
    const lastScreen = watchScreen(ctx, changed);
    ready = true;
    paint();
    // Often enough for the seconds to be regular.
    const timer = setInterval(paint, 200);
    ctx.signal.addEventListener("abort", () => clearInterval(timer));

    return {
      update(next) {
        props = next;
        paint();
      },
    };
  },
});

function createTeam(side: Side) {
  const name = h("div", "name");
  const logo = h("img", "logo");
  logo.alt = "";
  const node = h("div", `panel team ${side}`, logo, name);
  applySide(node, side);
  return { node, name, logo };
}
