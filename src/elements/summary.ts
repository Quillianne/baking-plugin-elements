import { choice, choices, defineElement, text, toggle } from "@bakingcore/overlay-elements";
import type { Match, Player } from "@bakingcore/sdk";
import { fit, h, setVar, write } from "../lib/dom.ts";
import { statNames, teamName } from "../lib/labels.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { playersOf, sideOf, sides, teamOf, type Side, type Stat } from "../lib/match.ts";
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
  .bars { align-self: stretch; display: grid; gap: calc(0.6 * var(--u)); }
  .bar { display: grid; grid-template-columns: calc(9 * var(--u)) 1fr calc(9 * var(--u)); align-items: center; row-gap: calc(0.3 * var(--u)); font-size: calc(3.2 * var(--u)); line-height: 1; text-align: center; }
  .bar > .count { grid-row: 2; }
  .bar .label { grid-column: 2; grid-row: 1; font-size: calc(2.1 * var(--u)); opacity: 0.85; }
  /* Both teams share it, and its middle is marked. */
  .share { grid-column: 2; grid-row: 2; position: relative; }
  .share::after { content: ""; position: absolute; left: 50%; top: calc(-0.4 * var(--u)); bottom: calc(-0.4 * var(--u)); width: calc(0.4 * var(--u)); margin-left: calc(-0.2 * var(--u)); background: var(--text); }
  .rail { height: calc(2 * var(--u)); display: flex; overflow: hidden; }
  .fill { background: var(--team); }
  /* Only what one player did. */
  .own { align-self: stretch; flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(20 * var(--u)), 1fr)); gap: calc(2 * var(--u)); align-content: center; }
  .tile { height: calc(26 * var(--u)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(2 * var(--u)); }
  .tile .number { font-size: calc(11 * var(--u)); font-weight: 900; }
  .tile .label { font-size: calc(2.8 * var(--u)); opacity: 0.8; }
`;

const totals = ["shots", "saves", "assists", "demos"] as const satisfies Stat[];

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
    stats: choices(["score", "goals", "assists", "saves", "shots"], statNames, {
      label: t("Numbers", "Statistiques"),
    }),
    compare: toggle(true, {
      label: t("Compare the teams", "Comparer les équipes"),
      when: { who: "all" },
    }),
    best: toggle(true, {
      label: t("Mark the best player", "Indiquer le meilleur joueur"),
      when: { who: "all" },
    }),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "summary", CSS);
    const result = h("div", "result");
    const teams = { blue: createTeam("blue"), orange: createTeam("orange") };
    const lists = { blue: h("div", "list"), orange: h("div", "list") };
    for (const side of sides) applySide(lists[side], side);
    const body = h("div", "body", lists.blue, lists.orange);
    const bars = h("div", "bars");
    const own = h("div", "own");
    box.append(
      h("div", "screen", result, h("div", "final", teams.blue.node, teams.orange.node), body, bars, own),
    );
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
        const seen = { ...match, players: [...final.players.values()] };

        applyLook(box, props);
        applyTeamColors(box, props, match);
        const goals = (side: Side) => teamOf(match, side)?.score ?? 0;
        const winner =
          sideOf(match.winner) ??
          (goals("blue") === goals("orange") ? undefined : goals("blue") > goals("orange") ? "blue" : "orange");
        const me = seen.players.find(({ shortcut }) => shortcut === match.localPlayer) ?? seen.players[0];
        const mine = props.who === "mine";
        const tell = (en: string, fr: string) => say(ctx.language, t(en, fr));
        const name = winner && teamName(match, winner, ctx.language);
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
          write(team.name, teamName(match, side, ctx.language));
          write(team.goals, goals(side));
          team.node.classList.toggle("lost", winner !== undefined && winner !== side);
        }
        body.hidden = mine;
        bars.hidden = mine || !props.compare;
        own.hidden = !mine;

        // The rest is made again, but only when a number changes.
        const next = JSON.stringify([
          seen.players.map(({ name, team, stats }) => [name, team, stats]),
          props.stats, props.best, mine, winner, ctx.language,
          sides.map((side) => teamName(match, side, ctx.language)),
        ]);
        if (next !== drawn) {
          drawn = next;
          if (mine) own.replaceChildren(...(me ? props.stats.map((stat) => tile(me, stat)) : []));
          else {
            const best = props.best && winner && playersOf(seen, winner, "score")[0];
            for (const side of sides) {
              lists[side].replaceChildren(
                row("panel row head", teamName(match, side, ctx.language), props.stats.map((stat) => say(ctx.language, statNames[stat]))),
                ...playersOf(seen, side, "score").map((player) =>
                  row(
                    `panel row${player === best ? " best" : ""}`,
                    player.name,
                    props.stats.map((stat) => player.stats[stat]),
                  ),
                ),
              );
            }
            bars.replaceChildren(...totals.map((stat) => bar(seen, stat)));
          }
        }
        fit(result, 0.4);
        for (const side of sides) fit(teams[side].name, 0.5);
      },
      { maxRate: 2 },
    );

    function tile(player: Player, stat: Stat): HTMLElement {
      const label = say(ctx.language, statNames[stat]);
      const node = h("div", "panel tile", h("div", "number", String(player.stats[stat])), h("div", "label", label));
      applySide(node, sideOf(player.team));
      return node;
    }

    function bar(match: Match, stat: Stat): HTMLElement {
      const [blue = 0, orange = 0] = sides.map((side) =>
        playersOf(match, side, "game").reduce((sum, { stats }) => sum + stats[stat], 0),
      );
      // Nothing on either side is a draw.
      const share = blue + orange === 0 ? 50 : (100 * blue) / (blue + orange);
      const fill = (side: Side, width: number) => {
        const node = h("div", "fill");
        setVar(node, "width", `${width}%`);
        applySide(node, side);
        return node;
      };
      return h(
        "div",
        "bar",
        h("div", "count", String(blue)),
        h("div", "label", say(ctx.language, statNames[stat])),
        h("div", "share", h("div", "rail", fill("blue", share), fill("orange", 100 - share))),
        h("div", "count", String(orange)),
      );
    }
  },
});

function row(name: string, who: string, numbers: (string | number)[]): HTMLElement {
  return h("div", name, h("div", "who cut", who), ...numbers.map((one) => h("div", "stat", String(one))));
}

function createTeam(side: Side) {
  const name = h("div", "name cut");
  const goals = h("div", "goals");
  const node = h("div", `panel team ${side}`, name, goals);
  applySide(node, side);
  return { node, name, goals };
}
