/**
 * Adapted from Rocket League Broadcast Studio, under the MIT licence:
 * https://github.com/jarrettabello/rocket-league-broadcast-studio
 */

import inter from "@fontsource/inter/files/inter-latin-900-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const GLOSS = "linear-gradient(180deg, #ffffff29, transparent 46%)";
const TILE = `
  linear-gradient(135deg, #ffffff47, transparent 34%),
  repeating-linear-gradient(125deg, #ffffff1a 0 1px, transparent 1px 16px),
  linear-gradient(145deg, var(--team), color-mix(in srgb, var(--team) 56%, #020509))`;

export default {
  name: t("Studio", "Studio"),
  fonts: { main: ["Baking Inter", inter] },
  css: {
    all: `
      .root { text-shadow: 0 0.06em 0 #000000b3; filter: drop-shadow(0 4px 6px #00000080); }
      .panel { border-radius: 0; background: ${GLOSS}, var(--background); box-shadow: inset 0 0 0 1px #ffffff2e; }
    `,
    scoreboard: `
      .panel { clip-path: polygon(2.5% 0, 97.5% 0, 100% 100%, 0 100%); }
      .side { position: relative; }
      .side.blue { padding-left: calc(20 * var(--u)); }
      .side.orange { padding-right: calc(20 * var(--u)); }
      .edge { width: auto; position: absolute; bottom: calc(9 * var(--u)); height: calc(5 * var(--u)); left: calc(28 * var(--u)); right: calc(136 * var(--u)); box-shadow: 0 0 calc(12 * var(--u)) var(--team); }
      .orange .edge { left: calc(136 * var(--u)); right: calc(28 * var(--u)); }
      .side.blue .name { text-align: right; }
      .side.orange .name { text-align: left; }
      .score { background: ${TILE}; color: #fff; text-shadow: 0.05em 0.05em 0 #000000d1; box-shadow: 0 0 calc(26 * var(--u)) var(--team); }
    `,
    "team-score": `.panel { background: ${TILE}; color: #fff; } span { text-shadow: 0.05em 0.05em 0 #000000d1; }`,
    table: `
      .panel { overflow: visible; display: flex; flex-direction: column; background: none; box-shadow: none; }
      .line.player { background: ${GLOSS}, var(--background); box-shadow: inset 0 0 0 1px #ffffff2e; }
      .line.head { background: ${TILE}; color: #fff; }
      .line.followed { background: linear-gradient(90deg, color-mix(in srgb, var(--team) 60%, transparent), transparent), var(--background); }
      .name { text-transform: uppercase; font-size: calc(34 * var(--u)); }
      .bar { height: calc(9 * var(--u)); }
      .fill { box-shadow: 0 0 calc(14 * var(--u)) var(--team); }
      .player .stat, .player .boost { align-self: stretch; display: grid; align-items: center; justify-content: center; border-left: 1px solid #ffffff24; }
      .mirror .player .stat, .mirror .player .boost { border-left: 0; border-right: 1px solid #ffffff24; }
    `,
    columns: `
      .column { border-radius: 0; background: ${GLOSS}, var(--background); box-shadow: inset 0 0 0 1px #ffffff2e; }
      .fill { box-shadow: 0 0 calc(14 * var(--u)) var(--team); }
      .followed::after { box-shadow: inset 0 0 0 calc(4 * var(--u)) var(--text); }
      .who { text-transform: uppercase; }
    `,
    actions: `
      .plate { border-radius: 0; background: ${GLOSS}, var(--background); box-shadow: inset 0 calc(-6 * var(--u)) 0 var(--team), inset 0 0 0 1px #ffffff2e; text-transform: uppercase; font-size: calc(30 * var(--u)); }
      .mirror .plate { border-radius: 0; background: ${GLOSS}, var(--background); }
      .dial .level { stroke-linecap: butt; }
      .badge { border-radius: 0; text-shadow: none; }
    `,
    boost: `
      circle { stroke-linecap: butt; }
      .level { filter: drop-shadow(0 0 2px var(--accent)); }
      .rail, .fill { border-radius: 0; }
      .fill { box-shadow: 0 0 12px var(--accent); }
    `,
    player: `
      .panel { border-left: calc(5 * var(--u)) solid var(--team); }
      .top { background: none; color: var(--text); padding-right: 0; }
      .name { text-transform: uppercase; }
      .top .boost { align-self: stretch; min-width: calc(70 * var(--u)); display: grid; place-items: center; background: #02050985; border-left: 1px solid #ffffff24; }
      .fill { background: var(--team); box-shadow: 0 0 calc(10 * var(--u)) var(--team); }
      .stats { padding: 0; background: #02050957; align-items: stretch; }
      .stat { display: grid; align-content: center; border-left: 1px solid #ffffff1f; }
      .stat:first-child { border-left: 0; }
    `,
    goal: `
      .panel { clip-path: polygon(2% 0, 98% 0, 100% 18%, 100% 82%, 98% 100%, 2% 100%, 0 82%, 0 18%); background: ${GLOSS}, repeating-linear-gradient(135deg, #ffffff13 0 2px, transparent 2px 24px), linear-gradient(90deg, transparent, color-mix(in srgb, var(--team) 40%, transparent) 60%, transparent), var(--background); }
      .title { background: ${TILE}; color: #fff; text-shadow: 0.06em 0.06em 0 #000000db; }
      .scorer { text-transform: uppercase; }
    `,
    feed: `.line { text-transform: uppercase; } .line > .cut { font-size: 0.85em; }`,
    title: `
      .team .panel { background: ${TILE}; color: #fff; text-shadow: 0.05em 0.05em 0 #000000d1; }
      .panel { clip-path: polygon(calc(14 * var(--u)) 0, calc(100% - 14 * var(--u)) 0, 100% 100%, 0 100%); }
      .cut { text-transform: uppercase; }
    `,
    transition: `
      .root { --lean: -14deg; }
      .third > div { background: ${TILE}; }
      .word { text-shadow: 0.05em 0.05em 0 #000000d1; }
    `,
    summary: `
      .goals, .number { text-shadow: 0.05em 0.05em 0 #000000d1; }
      .row.head { background: ${TILE}; color: #fff; }
      .team { clip-path: polygon(0 0, 100% 0, 100% 100%, 3% 100%); border-bottom: calc(0.7 * var(--u)) solid var(--team); }
      .team.orange { clip-path: polygon(0 0, 100% 0, 97% 100%, 0 100%); }
    `,
  },
} satisfies Theme;
