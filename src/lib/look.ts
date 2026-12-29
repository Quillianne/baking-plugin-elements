/** The settings that elements share, so that they look alike and change alike. */

import { color, font, number, toggle, type Values } from "@bakingcore/overlay-elements";
import type { Match, Team } from "@bakingcore/sdk";
import { readableOn } from "./color.ts";
import { h, setVar } from "./dom.ts";
import { sides, teamOf, type Side } from "./match.ts";
import { t } from "./text.ts";

const group = t("Look", "Style");

export const look = {
  font: font("system-ui", { label: t("Font", "Police"), group }),
  textColor: color("#ffffff", { label: t("Text colour", "Couleur du texte"), group }),
  background: color("#0b0f17e6", { label: t("Background", "Fond"), group }),
  radius: number(12, {
    label: t("Rounded corners", "Coins arrondis"),
    group,
    min: 0,
    max: 200,
    unit: "px",
  }),
};

const teams = t("Team colours", "Couleurs des équipes");
const chosen = { group: teams, when: { gameColors: false } };

export const teamColors = {
  gameColors: toggle(true, { label: t("Those of the game", "Celles du jeu"), group: teams }),
  blue: color("#1873ff", { ...chosen, label: t("Blue team", "Équipe bleue") }),
  orange: color("#e8751a", { ...chosen, label: t("Orange team", "Équipe orange") }),
};

const BASE = `
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  .root {
    width: 100%; height: 100%;
    font-family: var(--font), system-ui, sans-serif;
    font-weight: 700; line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .panel { background: var(--background); border-radius: var(--radius); overflow: hidden; }
  .cut { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25; }
`;

/** Prepares the box of an element, hidden until there is something to show. */
export function createRoot(root: ShadowRoot, css: string): HTMLElement {
  const style = document.createElement("style");
  style.textContent = BASE + css;
  const box = h("div", "root");
  box.hidden = true;
  root.append(style, box);
  return box;
}

export function applyLook(box: HTMLElement, props: Values<typeof look>): void {
  setVar(box, "--font", props.font);
  setVar(box, "--text", props.textColor);
  setVar(box, "--background", props.background);
  setVar(box, "--radius", `${props.radius}px`);
}

/** Sets `--blue` and `--orange`, and the colours of a text above them. */
export function applyTeamColors(
  box: HTMLElement,
  props: Values<typeof teamColors>,
  match: Match | null,
): void {
  for (const side of sides) {
    const team = match && teamOf(match, side);
    const value = colorOf(team, props.gameColors, props[side]);
    setVar(box, `--${side}`, value);
    setVar(box, `--on-${side}`, readableOn(value));
  }
}

function colorOf(team: Team | null | undefined, fromGame: boolean, own: string): string {
  const given = team?.primaryColor;
  return fromGame && given && /^#[0-9a-f]{6}$/i.test(given) ? given : own;
}

/** For the parts of an element that belong to one team. */
export function applySide(node: HTMLElement, side: Side | undefined): void {
  setVar(node, "--team", side ? `var(--${side})` : "#6b7280");
  setVar(node, "--on-team", side ? `var(--on-${side})` : "#ffffff");
}
