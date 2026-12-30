import { choice, choices, defineElement, number, text, toggle } from "@bakingcore/overlay-elements";
import type { Match, Player } from "@bakingcore/sdk";
import { BAR, compare, createBar, measureNames } from "../lib/compare.ts";
import { fit, h, setVar, write } from "../lib/dom.ts";
import { statNames, teamName } from "../lib/labels.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { playersOf, sideOf, sides, teamOf, type Side } from "../lib/match.ts";
import { createMarks, MARKS } from "../lib/marks.ts";
import { exampleSeries, seriesOf, watchFigures, watchSeries, type Figures, type Series } from "../lib/others.ts";
import { say, t } from "../lib/text.ts";

/** `--u` is a hundredth of the height of a 16:9 box. */
const CSS = `
  .root { --u: min(1cqh, 0.5625cqw); }
  .screen {
    position: relative; width: 100%; height: 100%; overflow: hidden;
    display: flex; flex-direction: column; align-items: center; gap: calc(3 * var(--u)); padding: calc(5 * var(--u)) calc(7 * var(--u));
    background:
      radial-gradient(ellipse 60% 90% at 0% 0%, color-mix(in srgb, var(--blue) 45%, transparent), transparent),
      radial-gradient(ellipse 60% 90% at 100% 0%, color-mix(in srgb, var(--orange) 45%, transparent), transparent),
      color-mix(in srgb, var(--background) 96%, #000);
  }
  .screen > .marks { position: absolute; top: calc(2 * var(--u)); left: 0; right: 0; }
  .result { font-size: calc(9 * var(--u) * var(--fit, 1)); font-weight: 900; text-transform: uppercase; max-width: 100%; white-space: nowrap; }
  .final { align-self: stretch; display: flex; justify-content: center; align-items: stretch; height: calc(13 * var(--u)); gap: calc(1.4 * var(--u)); }
  .team { flex: 1; min-width: 0; display: flex; align-items: center; gap: calc(3 * var(--u)); padding: 0 calc(3 * var(--u)); }
  .team.orange { flex-direction: row-reverse; }
  .team .name { flex: 1; font-size: calc(5 * var(--u) * var(--fit, 1)); text-transform: uppercase; }
  .team.orange .name { text-align: right; }
  .goals { font-size: calc(10 * var(--u)); font-weight: 900; color: color-mix(in srgb, var(--team) 72%, #fff); }
  .lost { opacity: 0.55; }
  .body { align-self: stretch; flex: 1; min-height: 0; display: flex; gap: calc(3 * var(--u)); }
  .list { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(1 * var(--u)); }
  /* Lower when there are four players on each side. */
  .row { display: flex; align-items: center; flex: 0 1 calc(8.5 * var(--u)); min-height: 0; padding: 0 calc(2 * var(--u)); }
  .row.head { flex: none; height: calc(5 * var(--u)); background: var(--team); color: var(--on-team); }
  .row .who { flex: 1; min-width: 0; font-size: calc(3.2 * var(--u)); }
  .row .stat { width: calc(8.4 * var(--u)); text-align: center; font-size: calc(3.2 * var(--u)); }
  .head .who { font-size: calc(2.4 * var(--u)); text-transform: uppercase; }
  .head .stat { font-size: calc(1.9 * var(--u)); }
  .best .who::after { content: "MVP"; margin-left: calc(1.2 * var(--u)); padding: calc(0.3 * var(--u)) calc(0.9 * var(--u)); border-radius: calc(0.6 * var(--u)); background: #ffd23f; color: #0b0f17; font-size: 0.6em; vertical-align: middle; text-shadow: none; }
  .bars { align-self: stretch; display: grid; gap: calc(0.6 * var(--u)) calc(6 * var(--u)); }
  .bars.two { grid-template-columns: 1fr 1fr; grid-template-rows: repeat(var(--rows), auto); grid-auto-flow: column; row-gap: calc(1.4 * var(--u)); }
  /* Only what one player did. */
  .own { align-self: stretch; flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(20 * var(--u)), 1fr)); gap: calc(2 * var(--u)); align-content: center; }
  .own:has(> :nth-child(6)) { grid-template-columns: repeat(3, 1fr); }
  .own:has(> :nth-child(6)) .tile { height: calc(22 * var(--u)); }
  .tile { height: calc(26 * var(--u)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(2 * var(--u)); }
  .tile .number { font-size: calc(11 * var(--u)); font-weight: 900; }
  .tile .label { font-size: calc(2.8 * var(--u)); opacity: 0.8; }
  /* The winner alone, before the numbers. */
  .intro { position: absolute; inset: 0; z-index: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: calc(4 * var(--u)); padding: calc(6 * var(--u)); background: linear-gradient(110deg, var(--team), color-mix(in srgb, var(--team) 45%, #000)); color: var(--on-team); }
  .intro .word { font-size: calc(9 * var(--u)); text-transform: uppercase; opacity: 0.75; }
  .intro .winner { max-width: 100%; white-space: nowrap; font-size: calc(28 * var(--u) * var(--fit, 1)); font-weight: 900; text-transform: uppercase; }
  .intro .last { font-size: calc(16 * var(--u)); font-weight: 900; }
  .intro .hero { font-size: calc(5 * var(--u)); }
`;

/** What the table can show. The game does not give the last two by itself. */
const numberNames = { ...statNames, boost: t("Boost", "Boost"), speed: t("km/h", "km/h") };
type NumberName = keyof typeof numberNames;
/** With more room, for a single player. */
const longNames = { ...numberNames, boost: measureNames.boost, speed: t("Speed, km/h", "Vitesse, km/h") };

type Seen = Match & { figures: Figures | undefined };

function numberOf({ figures }: Seen, player: Player, name: NumberName): number | null {
  if (name !== "boost" && name !== "speed") return player.stats[name];
  const own = figures?.players.find(({ shortcut }) => shortcut === player.shortcut);
  return own?.[name] ?? null;
}

export default defineElement({
  props: {
    who: choice(
      "all",
      {
        all: t("Both teams", "Les deux équipes"),
        mine: t("The player on this computer", "Le joueur de cet ordinateur"),
      },
      { label: t("Shows", "Montre") },
    ),
    title: text("", {
      label: t("Title", "Titre"),
      placeholder: t("The result", "Le résultat"),
    }),
    intro: number(0, {
      label: t("Winner alone, before the numbers", "Vainqueur seul, avant les statistiques"),
      min: 0,
      max: 30,
      unit: "s",
      when: { who: "all" },
    }),
    stats: choices(["score", "goals", "assists", "saves", "shots", "boost"], numberNames, {
      label: t("Numbers", "Statistiques"),
      help: t(
        "Boost and speed need the Replays plugin.",
        "Le boost et la vitesse demandent le plugin Replays.",
      ),
    }),
    compare: toggle(true, {
      label: t("Compare the teams", "Comparer les équipes"),
      when: { who: "all" },
    }),
    compared: choices(["shots", "saves", "demos", "boost", "possession", "speed"], measureNames, {
      label: t("Numbers of the teams", "Statistiques des équipes"),
      when: { who: "all", compare: true },
    }),
    best: toggle(true, {
      label: t("Mark the best player", "Indiquer le meilleur joueur"),
      when: { who: "all" },
    }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "summary", BAR + MARKS + CSS);
    const figures = watchFigures(ctx);
    const lastSeries = watchSeries(ctx);
    const example = ctx.preview
      ? exampleSeries("playing", { event: "", stage: "", next: "", teams: ["", ""] })
      : undefined;
    const marks = createMarks();
    const intro = createIntro();
    const result = h("div", "result");
    const teams = { blue: createTeam("blue"), orange: createTeam("orange") };
    const lists = { blue: h("div", "list"), orange: h("div", "list") };
    for (const side of sides) applySide(lists[side], side);
    const body = h("div", "body", lists.blue, lists.orange);
    const bars = h("div", "bars");
    const own = h("div", "own");
    const screen = h("div", "screen", result, h("div", "final", teams.blue.node, teams.orange.node), body, bars, own, marks.node);
    box.append(screen, intro.node);
    /** When the match ended, if it was seen. */
    let ended: number | undefined;
    let running = false;
    /** Players leave as soon as the match is over, and their numbers must stay. */
    let final = { key: "", players: new Map<string, Player>() };
    let drawn = "";

    return live(
      ctx,
      (match, props) => {
        box.hidden = !match;
        if (!match) return;
        const over = match.phase === "ended" || match.phase === "podium";
        if (!over || final.key !== match.key) final = { key: match.key, players: new Map() };
        for (const player of match.players) final.players.set(`${player.id} ${player.shortcut}`, player);
        const seen: Seen = { ...match, players: [...final.players.values()], figures: figures(match) };
        const series = seriesOf(match, lastSeries());
        marks.paint(series ?? example);
        if (over && running) ended = Date.now();
        if (!over) ended = undefined;
        running = !over;

        applyLook(box, props);
        applyTeamColors(box, props, match);
        const goals = (side: Side) => teamOf(match, side)?.score ?? 0;
        const winner =
          sideOf(match.winner) ??
          (goals("blue") === goals("orange") ? undefined : goals("blue") > goals("orange") ? "blue" : "orange");
        const me = seen.players.find(({ shortcut }) => shortcut === match.localPlayer) ?? seen.players[0];
        const mine = props.who === "mine";
        const tell = (en: string, fr: string) => say(ctx.language, t(en, fr));
        const name = winner && teamName(match, winner, ctx.language, series);
        write(
          result,
          props.title ||
            (!winner
              ? tell("End of the match", "Fin du match")
              : mine
                ? sideOf(me?.team) === winner ? tell("Victory", "Victoire") : tell("Defeat", "Défaite")
                : tell(`${name} win`, `Victoire : ${name}`)),
        );
        applySide(result, winner);
        for (const side of sides) {
          const team = teams[side];
          write(team.name, teamName(match, side, ctx.language, series));
          write(team.goals, goals(side));
          team.node.classList.toggle("lost", winner !== undefined && winner !== side);
        }
        screen.classList.toggle("mine", mine);
        // Without anyone who knows it, a column would be empty.
        const stats = props.stats.filter((stat) =>
          mine ? me && numberOf(seen, me, stat) !== null : seen.players.some((one) => numberOf(seen, one, stat) !== null),
        );
        const compared = mine || !props.compare ? [] : compare(seen, seen.figures, props.compared);
        body.hidden = mine;
        bars.hidden = compared.length === 0;
        own.hidden = !mine;

        // The rest is made again, but only when a number changes.
        const next = JSON.stringify([
          seen.players.map((one) => [one.name, one.team, one.stats.score, stats.map((stat) => numberOf(seen, one, stat))]),
          stats, compared, props.best, mine, winner, ctx.language,
          sides.map((side) => teamName(match, side, ctx.language, series)),
        ]);
        if (next !== drawn) {
          drawn = next;
          if (mine) own.replaceChildren(...(me ? stats.map((stat) => tile(seen, me, stat)) : []));
          else {
            const best = props.best && winner && playersOf(seen, winner, "score")[0];
            for (const side of sides) {
              lists[side].replaceChildren(
                row("panel row head", teamName(match, side, ctx.language, series), stats.map((stat) => say(ctx.language, numberNames[stat]))),
                ...playersOf(seen, side, "score").map((player) =>
                  row(
                    `panel row${player === best ? " best" : ""}`,
                    player.name,
                    stats.map((stat) => show(numberOf(seen, player, stat))),
                    stats.map((stat) => say(ctx.language, longNames[stat])),
                  ),
                ),
              );
            }
            // More of them would leave no room for the players.
            bars.classList.toggle("two", compared.length > 4);
            setVar(bars, "--rows", String(Math.ceil(compared.length / 2)));
            bars.replaceChildren(...compared.map((one) => createBar(ctx.language, one)));
          }
        }
        const alone = ended !== undefined && Date.now() - ended < props.intro * 1000 && !mine && winner;
        intro.node.hidden = !alone;
        if (alone) {
          applySide(intro.node, winner);
          setVar(intro.node, "--rival", `var(--${winner === "blue" ? "orange" : "blue"})`);
          const hero = playersOf(seen, winner, "score")[0];
          intro.paint(series, {
            word: tell("Victory", "Victoire"),
            winner: name ?? "",
            last: `${goals("blue")} - ${goals("orange")}`,
            label: hero ? tell("Best player", "Meilleur joueur") : "",
            hero: hero?.name ?? "",
          });
        }
        fit(result, 0.4);
        for (const side of sides) fit(teams[side].name, 0.5);
      },
      { maxRate: 2 },
    );

    function show(value: number | null): string {
      return value === null ? "–" : Math.round(value).toLocaleString(ctx.language);
    }

    function tile(seen: Seen, player: Player, stat: NumberName): HTMLElement {
      const label = say(ctx.language, longNames[stat]);
      const node = h("div", "panel tile", h("div", "number", show(numberOf(seen, player, stat))), h("div", "label", label));
      applySide(node, sideOf(player.team));
      return node;
    }
  },
});

/** `titles` are for the themes that write them in each line. */
function row(name: string, who: string, numbers: string[], titles?: string[]): HTMLElement {
  return h(
    "div",
    name,
    h("div", "who cut", who),
    ...numbers.map((one, index) => {
      const node = h("div", "stat", one);
      const title = titles?.[index];
      if (title) node.dataset.title = title;
      return node;
    }),
  );
}

function createIntro() {
  const parts = {
    word: h("div", "word"),
    winner: h("div", "winner"),
    last: h("div", "last"),
    label: h("div", "label"),
    hero: h("div", "name"),
  };
  const marks = createMarks();
  const { word, winner, last, label, hero } = parts;
  const node = h("div", "intro", word, winner, h("div", "end", last, marks.node), h("div", "hero", label, hero));
  node.hidden = true;
  return {
    node,
    paint(series: Series | undefined, texts: Record<keyof typeof parts, string>): void {
      for (const name of Object.keys(parts) as (keyof typeof parts)[]) write(parts[name], texts[name]);
      marks.paint(series);
      fit(winner, 0.3);
    },
  };
}

function createTeam(side: Side) {
  const name = h("div", "name cut");
  const goals = h("div", "goals");
  const node = h("div", `panel team ${side}`, name, goals);
  applySide(node, side);
  return { node, name, goals };
}
