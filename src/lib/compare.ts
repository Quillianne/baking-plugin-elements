/** Both teams on one bar, for any number they have. */

import type { Match } from "@bakingcore/sdk";
import { h, setVar } from "./dom.ts";
import { applySide } from "./look.ts";
import { playersOf, sides, type Side } from "./match.ts";
import type { Figures, SeriesNumbers } from "./others.ts";
import { say, t } from "./text.ts";

export const measureNames = {
  shots: t("Shots", "Tirs"),
  saves: t("Saves", "Arrêts"),
  goals: t("Goals", "Buts"),
  assists: t("Assists", "Passes décisives"),
  demos: t("Demos", "Démos"),
  boost: t("Boost used", "Boost utilisé"),
  // Nothing tells for sure who has the ball.
  possession: t("Estimated possession", "Possession estimée"),
  speed: t("Average speed", "Vitesse moyenne"),
};
export type Measure = keyof typeof measureNames;

export interface Compared {
  measure: Measure;
  blue: number;
  orange: number;
}

/** What is known for both teams: a bar with one side would say nothing. */
export function compare(match: Match, figures: Figures | undefined, measures: readonly Measure[]): Compared[] {
  return measures.flatMap((measure): Compared[] => {
    if (measure === "boost" || measure === "possession" || measure === "speed") {
      const [blue, orange] = figures?.teams.map((team) => team[measure]) ?? [];
      return blue == null || orange == null ? [] : [{ measure, blue, orange }];
    }
    const sum = (side: Side) =>
      playersOf(match, side, "game").reduce((total, { stats }) => total + stats[measure], 0);
    return [{ measure, blue: sum("blue"), orange: sum("orange") }];
  });
}

/** The same for a match of the series that is over. */
export function comparePast(blue: SeriesNumbers, orange: SeriesNumbers, measures: readonly Measure[]): Compared[] {
  return measures.flatMap((measure) => {
    if (measure === "speed") return [];
    const name = measure === "boost" ? "boostUsed" : measure;
    const [a, b] = [blue[name], orange[name]];
    return a === null || b === null ? [] : [{ measure, blue: a, orange: b }];
  });
}

export function formatMeasure(language: string, measure: Measure, value: number): string {
  if (measure !== "possession") return Math.round(value).toLocaleString(language);
  return new Intl.NumberFormat(language, { style: "percent" }).format(value);
}

/** `--u` is a hundredth of the height of a full screen. */
export const BAR = `
  .bar { display: grid; grid-template-columns: calc(12 * var(--u)) 1fr calc(12 * var(--u)); align-items: center; row-gap: calc(0.3 * var(--u)); font-size: calc(3.2 * var(--u)); line-height: 1; text-align: center; white-space: nowrap; }
  .bar > .count { grid-row: 2; }
  .bar .label { grid-column: 2; grid-row: 1; font-size: calc(2.1 * var(--u)); opacity: 0.85; }
  /* Both teams share it, and its middle is marked. */
  .share { grid-column: 2; grid-row: 2; position: relative; }
  .share::after { content: ""; position: absolute; left: 50%; top: calc(-0.4 * var(--u)); bottom: calc(-0.4 * var(--u)); width: calc(0.4 * var(--u)); margin-left: calc(-0.2 * var(--u)); background: var(--text); }
  .rail { height: calc(2 * var(--u)); display: flex; overflow: hidden; }
  .fill { background: var(--team); }
`;

export function createBar(language: string, { measure, blue, orange }: Compared): HTMLElement {
  // Nothing on either side is a draw.
  const share = blue + orange === 0 ? 50 : (100 * blue) / (blue + orange);
  const fill = (side: Side) => {
    const node = h("div", "fill");
    setVar(node, "width", `${side === "blue" ? share : 100 - share}%`);
    applySide(node, side);
    return node;
  };
  const count = (side: Side, value: number) => {
    const node = h("div", `count ${side}`, formatMeasure(language, measure, value));
    applySide(node, side);
    return node;
  };
  return h(
    "div",
    "bar",
    count("blue", blue),
    h("div", "label", say(language, measureNames[measure])),
    h("div", "share", h("div", "rail", ...sides.map(fill))),
    count("orange", orange),
  );
}

/**
 * Which of several things to show now: each in turn, for a few seconds, with
 * nothing in between.
 */
export class Turn {
  #start: number | undefined;

  /** The index of the one to show, or `undefined` for none. */
  now(on: boolean, every: number, seconds: number): number | undefined {
    if (!on) return undefined;
    this.#start ??= Date.now();
    const passed = (Date.now() - this.#start) / 1000;
    const round = Math.max(every, seconds + 1);
    return passed % round >= round - seconds ? Math.floor(passed / round) : undefined;
  }
}
