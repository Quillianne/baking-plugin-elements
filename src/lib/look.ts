/** The settings that elements share, so that they look alike and change alike. */

import { choice, color, font, number, toggle, type Values } from "@bakingcore/overlay-elements";
import type { Match, Team } from "@bakingcore/sdk";
import { readableOn } from "./color.ts";
import { h, setVar } from "./dom.ts";
import { sides, teamOf, type Side } from "./match.ts";
import { t } from "./text.ts";
import { loadFont, themeNames, themeOf, themes, type Part, type ThemeName } from "./themes.ts";

const group = t("Look", "Style");

const DEFAULT_FONT = "system-ui";

export const look = {
  theme: choice(
    "classic",
    Object.fromEntries(themeNames.map((name) => [name, themes[name].name])) as Record<
      ThemeName,
      { en: string; fr: string }
    >,
    {
      label: t("Theme", "Thème"),
      group,
      help: t(
        "The style: shapes, colours and font. What is shown stays the same.",
        "Le style : formes, couleurs et police. Ce qui est affiché ne change pas.",
      ),
    },
  ),
  font: font(DEFAULT_FONT, { label: t("Font", "Police"), group }),
  textColor: color("#ffffff", { label: t("Text colour", "Couleur du texte"), group }),
  background: color("#0b0f17e6", { label: t("Background", "Fond"), group }),
  radius: number(12, {
    label: t("Rounded corners", "Coins arrondis"),
    group,
    min: 0,
    max: 200,
    unit: "px",
    when: { theme: themeNames.filter((name) => themeOf(name).rounded) },
  }),
};

/** What the user chose or, as long as nothing was, what the theme prefers. */
const orTheme = (setting: { default: string }, value: string, own: string | undefined) =>
  value === setting.default && own ? own : value;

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

/** The style of the theme of each element, and which theme it holds. */
const worn = new WeakMap<HTMLElement, { parts: Part[]; style: HTMLStyleElement; key: string }>();

/** Prepares the box of an element, hidden until there is something to show. */
export function createRoot(root: ShadowRoot, part: Part | Part[], css: string): HTMLElement {
  const style = document.createElement("style");
  style.textContent = BASE + css;
  const themed = document.createElement("style");
  const box = h("div", "root");
  box.hidden = true;
  root.append(style, themed, box);
  worn.set(box, { parts: [part].flat(), style: themed, key: "" });
  return box;
}

function applyTheme(box: HTMLElement, name: ThemeName, font: string): void {
  const now = worn.get(box);
  const key = `${name} ${font}`;
  if (!now || now.key === key) return;
  now.key = key;
  const { css, fonts } = themeOf(name);
  now.style.textContent = [css.all, ...now.parts.map((part) => css[part])].join("");
  setVar(box, "--font", font);
  setVar(box, "--numbers", font);
  if (!fonts || font !== DEFAULT_FONT) return;
  const { main, numbers = main } = fonts;
  for (const [variable, file] of [["--font", main], ["--numbers", numbers]] as const) {
    // Only once it is there: texts are measured again when their font changes.
    loadFont(file).then(
      () => now.key === key && setVar(box, variable, `"${file[0]}", ${DEFAULT_FONT}`),
      () => {},
    );
  }
}

export function applyLook(box: HTMLElement, props: Values<typeof look>): void {
  applyTheme(box, props.theme, props.font);
  const { colors } = themeOf(props.theme);
  setVar(box, "--text", orTheme(look.textColor, props.textColor, colors?.text));
  setVar(box, "--background", orTheme(look.background, props.background, colors?.background));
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
