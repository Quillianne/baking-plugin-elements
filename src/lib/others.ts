/** What other plugins tell, when they are there. Everything works without them. */

import type { ElementContext } from "@bakingcore/overlay-elements";
import type { Match } from "@bakingcore/sdk";
import { sideOf, type Side } from "./match.ts";

/** From the Replays plugin. What the game hides is `null`. */
export interface Figures {
  key: string;
  players: { shortcut: number; boost: number | null; speed: number | null }[];
  teams: [TeamFigures, TeamFigures];
}
export interface TeamFigures {
  /** Boost used since the kick-off, where 100 is a full tank. */
  boost: number | null;
  /** On average, in km/h. */
  speed: number | null;
  /** From 0 to 1, guessed from who touched the ball last. */
  possession: number | null;
}

/** From the Tournament plugin: the series of matches between two teams. */
export interface Series {
  event: string;
  stage: string;
  firstTo: number;
  status: "ready" | "waiting" | "playing" | "over";
  winner: 0 | 1 | null;
  teams: SeriesTeam[];
  matches: { number: number; score: number[] | null; numbers: { teams: SeriesNumbers[] } | null }[];
  next: string;
  betweenMatches: "numbers" | "countdown";
}
export interface SeriesTeam {
  name: string;
  logo: string | null;
  wins: number;
  side: 0 | 1 | null;
}
export interface SeriesNumbers {
  goals: number;
  shots: number;
  saves: number;
  assists: number;
  demos: number;
  boostUsed: number | null;
  possession: number | null;
}

/** From the overlay editor: what is shown around the matches. */
export interface Screen {
  until: number | null;
}

function latest<T>(ctx: ElementContext<never>, item: string, changed?: () => void): () => T | undefined {
  let last: T | undefined;
  ctx.watch<T | null>(item, (value) => {
    last = value ?? undefined;
    changed?.();
  });
  return () => last;
}

// Any element can use these, whatever its settings are.
type Context = Pick<ElementContext, "watch" | "preview">;

export function watchFigures(ctx: Context): (match: Match) => Figures | undefined {
  const last = latest<Figures>(ctx as ElementContext<never>, "baking.replays@1/figures");
  return (match) => {
    const figures = last();
    if (figures?.key === match.key) return figures;
    return ctx.preview ? exampleFigures(match) : undefined;
  };
}

export const watchSeries = (ctx: Context, changed?: () => void): (() => Series | undefined) =>
  latest<Series>(ctx as ElementContext<never>, "baking.tournament@1/series", changed);

export const watchScreen = (ctx: Context, changed?: () => void): (() => Screen | undefined) =>
  latest<Screen>(ctx as ElementContext<never>, "baking.scenes@1/screen", changed);

/** The series, if this match belongs to it: another one may be played in between. */
export function seriesOf(match: Match, series: Series | undefined): Series | undefined {
  const final = match.phase === "ended" || match.phase === "podium";
  return series && (series.status === "playing" || (series.status === "over" && final)) ? series : undefined;
}

/** Places in the series of the blue team and of the orange one. */
export function places({ teams }: Series): Record<Side, 0 | 1> {
  const swapped = sideOf(teams[0]?.side) === "orange" || sideOf(teams[1]?.side) === "blue";
  return swapped ? { blue: 1, orange: 0 } : { blue: 0, orange: 1 };
}

const BOOST = [486, 512, 370, 268, 341, 265];
const SPEED = [64, 61, 58, 59, 57, 55];

function exampleFigures({ key, players }: Match): Figures {
  const known = players.map(({ shortcut, team, car }, index) => {
    const hidden = "missing" in car && car.missing === "hidden";
    return {
      shortcut,
      team,
      boost: hidden ? null : (BOOST[index % BOOST.length] as number),
      speed: hidden ? null : (SPEED[index % SPEED.length] as number),
    };
  });
  const teamFigures = (number: number, possession: number): TeamFigures => {
    const own = known.filter(({ team }) => team === number);
    const all = own.length > 0 && own.every(({ boost }) => boost !== null);
    const sum = (name: "boost" | "speed") => own.reduce((total, one) => total + (one[name] ?? 0), 0);
    return { boost: all ? sum("boost") : null, speed: all ? sum("speed") / own.length : null, possession };
  };
  return { key, players: known, teams: [teamFigures(0, 0.62), teamFigures(1, 0.38)] };
}

/** For the editor, as long as there is no real one. */
export const exampleSeries = (status: Series["status"], words: { event: string; stage: string; next: string; teams: [string, string] }): Series => ({
  event: words.event,
  stage: words.stage,
  firstTo: 3,
  status,
  winner: null,
  teams: [
    { name: words.teams[0], logo: null, wins: 2, side: 0 },
    { name: words.teams[1], logo: null, wins: 1, side: 1 },
  ],
  matches: [
    {
      number: 3,
      score: [5, 3],
      numbers: {
        teams: [
          { goals: 5, shots: 9, saves: 3, assists: 3, demos: 2, boostUsed: 1368, possession: 0.62 },
          { goals: 3, shots: 6, saves: 4, assists: 1, demos: 1, boostUsed: 874, possession: 0.38 },
        ],
      },
    },
  ],
  next: words.next,
  betweenMatches: "numbers",
});
