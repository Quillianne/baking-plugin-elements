/** Complete styles for every element, on top of the CSS of each one. */

import arena from "../themes/arena.ts";
import capsule from "../themes/capsule.ts";
import cut from "../themes/cut.ts";
import glass from "../themes/glass.ts";
import poster from "../themes/poster.ts";
import pill from "../themes/pill.ts";
import impact from "../themes/impact.ts";
import slant from "../themes/slant.ts";
import studio from "../themes/studio.ts";
import { t } from "./text.ts";

/** What a theme can change. `table` and `actions` are lists of players. */
export type Part =
  | "scoreboard"
  | "team-score"
  | "clock"
  | "table"
  | "actions"
  | "boost"
  | "player"
  | "goal"
  | "feed"
  | "title"
  | "transition"
  | "summary"
  | "series"
  | "versus"
  | "columns"
  | "waiting"
  | "pill";

/** The name given to a font, which other plugins must not use, and its file. */
type FontFile = [name: string, url: string];

export interface Theme {
  name: { en: string; fr: string };
  /** Follows the setting for rounded corners. */
  rounded?: boolean;
  /** Used until the user chooses a font. */
  fonts?: { main: FontFile; numbers?: FontFile };
  /** Used until the user chooses others. */
  colors?: { text: string; background: string };
  css: Partial<Record<Part | "all", string>>;
}

export const themes = {
  classic: { name: t("Classic", "Classique"), rounded: true, css: {} },
  studio,
  slant,
  arena,
  cut,
  glass,
  capsule,
  impact,
  poster,
  pill,
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;

export const themeNames = Object.keys(themes) as ThemeName[];
export const themeOf = (name: ThemeName): Theme => themes[name];

const loaded = new Map<string, Promise<unknown>>();

/**
 * Loads a font for the whole page, once: a style inside an element cannot
 * declare one. Without it, the next font of the list is used.
 */
export function loadFont([name, url]: FontFile): Promise<unknown> {
  let font = loaded.get(name);
  if (!font) {
    font = (async () => {
      // One file for every weight, so that the browser does not make it bolder.
      const face = new FontFace(name, `url("${url}")`, { weight: "100 900" });
      document.fonts.add(await face.load());
    })();
    font.catch((error: unknown) => console.warn(name, error));
    loaded.set(name, font);
  }
  return font;
}
