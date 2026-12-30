/** What the elements deduce from the state of the game. Nothing here draws. */

import type { Car, Clock, Match, Player, PlayerStats, Reading, Team } from "@bakingcore/sdk";

export type Side = "blue" | "orange";

/** Which team an element shows. The last two depend on who is playing here. */
export type TeamChoice = Side | "mine" | "theirs";

export const sides = ["blue", "orange"] as const satisfies Side[];

/** Every goal counts in overtime, so time goes up there: `+0:12`. */
export function formatClock({ seconds, overtime }: Clock): string {
  const whole = Math.max(0, Math.floor(seconds));
  const rest = String(whole % 60).padStart(2, "0");
  return `${overtime ? "+" : ""}${Math.floor(whole / 60)}:${rest}`;
}

export const sideOf = (team: number | null | undefined): Side | undefined =>
  team === 0 ? "blue" : team === 1 ? "orange" : undefined;

/** Without a player on this computer, "mine" is blue and "theirs" orange. */
export function resolveSide(match: Match, choice: TeamChoice): Side {
  if (choice === "blue" || choice === "orange") return choice;
  const local = match.players.find(({ shortcut }) => shortcut === match.localPlayer);
  const mine = sideOf(local?.team) ?? "blue";
  if (choice === "mine") return mine;
  return mine === "blue" ? "orange" : "blue";
}

export const teamOf = (match: Match, side: Side): Team | undefined =>
  match.teams.find(({ number }) => sideOf(number) === side);

/**
 * The player followed by the camera, or else the one on this computer. In freeplay
 * the game may name neither, but there is only one.
 */
export function followed(match: Match): Player | undefined {
  const find = (wanted: number | null | undefined) =>
    match.players.find(({ shortcut }) => shortcut === wanted);
  const alone = match.players.length === 1 ? match.players[0] : undefined;
  return find(match.target?.shortcut) ?? find(match.localPlayer) ?? alone;
}

export type Order = "game" | "score";

export function playersOf(match: Match, side: Side, order: Order): Player[] {
  return match.players
    .filter(({ team }) => sideOf(team) === side)
    .sort(
      (a, b) =>
        (order === "score" ? b.stats.score - a.stats.score : 0) || a.shortcut - b.shortcut,
    );
}

/**
 * The boost of a car, from 0 to 100. A demolished car has none, and the game
 * hides the boost of others from players: it is then `undefined`.
 */
export function boostOf(car: Reading<Car>): number | undefined {
  if ("missing" in car) return car.missing === "noCar" ? 0 : undefined;
  if (car.value.demolished) return 0;
  return Math.min(100, Math.max(0, Math.round(car.value.boost)));
}

export type Unit = "kmh" | "mph";

/** Speeds come from the game in km/h. */
export function formatSpeed(speed: number, unit: Unit): string {
  return unit === "mph" ? `${Math.round(speed / 1.609344)} mph` : `${Math.round(speed)} km/h`;
}

export type Stat = Exclude<keyof PlayerStats, "carTouches">;

/** Kinds of actions that the feed can show. */
export type Action = "goal" | "assist" | "save" | "shot" | "demolition" | "other";

/** `EpicSave` is a save, `OvertimeGoal` a goal... */
export function actionOf(stat: string): Action {
  // "Shot on Goal" is not a goal.
  if (/shot/i.test(stat)) return "shot";
  if (/demoli/i.test(stat)) return "demolition";
  if (/sav(e|ior)/i.test(stat)) return "save";
  if (/goal/i.test(stat)) return "goal";
  if (/assist/i.test(stat)) return "assist";
  return "other";
}
