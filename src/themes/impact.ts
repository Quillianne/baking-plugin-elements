/**
 * Adapted from RLO4OBS, by the RLO4OBS contributors, under the GPL 3.0 or later:
 * https://github.com/Random-Luck/RLO4OBS
 */

import archivo from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const EDGE = "inset 0 0 0 1px #ffffff1a";
const FLASH = "linear-gradient(90deg, transparent, var(--team) 50%, transparent)";

export default {
  name: t("Impact", "Impact"),
  rounded: true,
  fonts: { main: ["Baking Archivo Black", archivo] },
  css: {
    all: `
      .root { font-style: italic; text-transform: uppercase; filter: drop-shadow(0 5px 10px #00000080); }
      .panel { border-radius: calc(var(--radius) * 0.5); box-shadow: ${EDGE}; }
    `,
    scoreboard: `
      .edge { display: none; }
      .side { box-shadow: inset 0 calc(8 * var(--u)) var(--team); }
      .name { font-size: calc(32 * var(--u) * var(--fit, 1)); }
      .score { background: none; color: var(--team); font-size: calc(66 * var(--u)); text-shadow: 0 0 calc(20 * var(--u)) color-mix(in srgb, var(--team) 60%, transparent); }
      .clock { font-size: calc(46 * var(--u)); box-shadow: inset 0 calc(8 * var(--u)) #ffffff1a; }
    `,
    "team-score": `.panel { border-top: max(3px, 5cqh) solid color-mix(in srgb, var(--team) 60%, #fff); } span { font-size: min(64cqh, 50cqw); }`,
    clock: `span { font-size: min(54cqh, 21cqw); }`,
    table: `
      .panel { border-top: calc(8 * var(--u)) solid var(--team); }
      .line.head { background: none; color: var(--team); border-bottom: calc(4 * var(--u)) solid #ffffff1a; }
      .head .name { font-size: calc(26 * var(--u)); }
      .head .stat { font-size: calc(16 * var(--u)); color: #aaa; }
      .line.player { border-bottom: 1px solid #ffffff14; }
      .name { font-size: calc(29 * var(--u)); }
      .stat { font-size: calc(29 * var(--u)); }
      .boost { font-size: calc(33 * var(--u)); }
      .bar { height: calc(9 * var(--u)); }
      .line { height: calc(var(--row) - 3 * var(--u)); }
    `,
    columns: `
      .column { border-top: calc(8 * var(--u)) solid var(--team); }
      .value { font-size: calc(32 * var(--u)); }
      .who { font-size: calc(24 * var(--u)); }
    `,
    actions: `
      .plate { font-size: calc(28 * var(--u)); background: var(--background); border-radius: calc(var(--radius) * 0.5); }
      .mirror .plate { background: var(--background); border-radius: calc(var(--radius) * 0.5); }
      .value { font-size: calc(30 * var(--u)); }
      .badge .word { font-size: calc(23 * var(--u)); }
    `,
    boost: `
      .disc { fill: none; }
      .track, .level { stroke-width: 9; }
      .ring .value { font-size: min(33cqw, 33cqh); text-shadow: 0 0 20px #000000e6; }
      .bar .value { font-size: min(50cqh, 11cqw); }
    `,
    player: `
      .panel { border-left: calc(7 * var(--u)) solid var(--team); }
      .top { background: none; color: var(--text); flex: 30; padding-top: calc(5 * var(--u)); }
      .name { font-size: calc(22 * var(--u)); }
      .boost { font-size: calc(26 * var(--u)); color: var(--team); }
      .fill { background: var(--team); }
      .number { font-size: calc(27 * var(--u)); }
      .title { color: var(--team); opacity: 1; font-size: calc(9.5 * var(--u)); letter-spacing: 0.06em; }
    `,
    goal: `
      .panel { border-radius: 0; box-shadow: none; background: ${FLASH}; justify-content: center; text-shadow: 0 3px 6px #00000080; color: var(--on-team); }
      .title { background: none; font-size: calc(58 * var(--u)); padding: 0 calc(20 * var(--u)) 0 calc(80 * var(--u)); }
      .who { flex: 0 1 auto; padding: 0 calc(14 * var(--u)); }
      .scorer { font-size: calc(32 * var(--u) * var(--fit, 1)); }
      .assist { font-size: calc(16 * var(--u) * var(--fit, 1)); }
      .speed { font-size: calc(22 * var(--u)); padding-right: calc(80 * var(--u)); }
    `,
    feed: `.line { font-size: calc(30 * var(--u)); border-left-width: calc(12 * var(--u)); }`,
    title: `
      .panel { box-shadow: inset 0 calc(6 * var(--u)) #ffffff1a; }
      .team .panel { border-radius: 0; box-shadow: none; background: ${FLASH}; text-shadow: 0 3px 6px #00000080; }
      .cut { font-size: calc(46 * var(--u) * var(--fit, 1)); }
    `,
    transition: `
      .root { --lean: -12deg; }
      .first > div, .second > div { background: ${FLASH}, #0a0a0c; }
      .third > div { background: radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--team) 55%, #000), #0a0a0c 75%); }
      .words { color: #fff; }
      .word { padding-right: 0.08em; color: color-mix(in srgb, var(--team) 70%, #fff); text-shadow: 0 0 0.25em var(--team); }
    `,
    summary: `
      .result { font-weight: 400; }
      .team { box-shadow: ${EDGE}, inset 0 calc(0.9 * var(--u)) var(--team); }
      .goals { font-weight: 400; color: var(--team); text-shadow: 0 0 0.3em color-mix(in srgb, var(--team) 60%, transparent); }
      .team .name { font-size: calc(4.4 * var(--u) * var(--fit, 1)); }
      .row.head { background: ${FLASH}; color: #fff; }
      .row .who, .row .stat { font-size: calc(2.7 * var(--u)); }
      .row.head .stat { font-size: calc(1.5 * var(--u)); }
      .tile .number { font-weight: 400; color: var(--team); }
    `,
  },
} satisfies Theme;
