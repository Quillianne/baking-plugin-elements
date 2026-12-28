import type { Match } from "@bakingcore/sdk";
import { teamOf, type Side } from "./match.ts";
import { say, t } from "./text.ts";

const teamNames = {
  blue: t("Blue", "Bleus"),
  orange: t("Orange", "Oranges"),
};

export const teamChoices = {
  blue: t("Blue", "Bleue"),
  orange: t("Orange", "Orange"),
  mine: t("Mine", "La mienne"),
  theirs: t("The opponents", "Les adversaires"),
};

export const statNames = {
  score: t("Score", "Score"),
  goals: t("Goals", "Buts"),
  assists: t("Assists", "Passes"),
  saves: t("Saves", "Arrêts"),
  shots: t("Shots", "Tirs"),
  demos: t("Demos", "Démos"),
  touches: t("Touches", "Touches"),
};

/** "Blue" and "Orange" are not names chosen by the teams: they are translated. */
export function teamName(match: Match, side: Side, language: string): string {
  const name = teamOf(match, side)?.name.trim();
  const usual = teamNames[side];
  return !name || name.toLowerCase() === usual.en.toLowerCase() ? say(language, usual) : name;
}
