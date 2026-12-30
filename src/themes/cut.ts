/**
 * Adapted from the CCRS overlay, by Albert Pangilinan, under the GPL 3.0:
 * https://github.com/AlbertPangilinan/CCRS
 */

import bebas from "@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const FLAT = "color-mix(in srgb, var(--background) 45%, #000)";

export default {
  name: t("Cut", "Tranchant"),
  fonts: { main: ["Baking Bebas Neue", bebas] },
  css: {
    all: `
      .root { filter: drop-shadow(2px 2px 6px #00000040); }
      .panel { border-radius: 0; background: ${FLAT}; }
    `,
    scoreboard: `
      .panel { background: none; }
      .side { background: var(--team); color: var(--on-team); }
      .edge { display: none; }
      .name { font-size: calc(54 * var(--u) * var(--fit, 1)); }
      .side.blue { clip-path: polygon(0 0, 100% 0, 100% 100%, calc(40 * var(--u)) 100%); padding-left: calc(34 * var(--u)); }
      .side.orange { clip-path: polygon(0 0, 100% 0, calc(100% - 40 * var(--u)) 100%, 0 100%); padding-right: calc(34 * var(--u)); }
      .score { background: none; font-size: calc(92 * var(--u)); }
      .clock { background: ${FLAT}; font-size: calc(80 * var(--u)); }
    `,
    "team-score": `.panel { background: var(--back); } span { font-size: min(92cqh, 76cqw); }`,
    clock: `span { font-size: min(88cqh, 38cqw); }`,
    table: `
      .panel { background: none; }
      .line.player { border: 0; padding-right: calc(60 * var(--u)); background: ${FLAT}; margin-top: calc(8 * var(--u)); height: calc(var(--row) - 8 * var(--u)); clip-path: polygon(0 0, calc(100% - 52 * var(--u)) 0, 100% 100%, 0 100%); }
      .mirror .line.player { border: 0; padding: 0 calc(22 * var(--u)) 0 calc(60 * var(--u)); clip-path: polygon(calc(52 * var(--u)) 0, 100% 0, 100% 100%, 0 100%); }
      .line.head { padding-right: calc(60 * var(--u)); }
      .mirror .line.head { padding: 0 calc(22 * var(--u)) 0 calc(60 * var(--u)); }
      .head .name { font-size: calc(46 * var(--u)); }
      .head .stat { font-size: calc(32 * var(--u)); font-weight: 400; }
      .line.followed { background: linear-gradient(90deg, var(--team), ${FLAT}); }
      .mirror .line.followed { background: linear-gradient(270deg, var(--team), ${FLAT}); }
      .name, .stat { font-size: calc(52 * var(--u)); }
      .boost { font-size: calc(56 * var(--u)); }
    `,
    columns: `
      /* Columns lean like the badges. */
      .root { gap: calc(4 * var(--u)); }
      .column { border-radius: 0; background: ${FLAT}; clip-path: polygon(0 0, calc(100% - 10 * var(--u)) 0, 100% 100%, calc(10 * var(--u)) 100%); }
      .mirror .column { clip-path: polygon(calc(10 * var(--u)) 0, 100% 0, calc(100% - 10 * var(--u)) 100%, 0 100%); }
      .value { font-size: calc(50 * var(--u)); translate: calc(-4 * var(--u)) 0; }
      .mirror .value { translate: calc(4 * var(--u)) 0; }
      .who { font-size: calc(36 * var(--u)); }
    `,
    actions: `
      .beside { --drop: 8; }
      .dial .disc { fill: ${FLAT}; }
      /* Plates and badges lean the same way, by 0.3 of their height. */
      .plate { border-radius: 0; background: ${FLAT}; font-size: calc(48 * var(--u)); margin-right: calc(-9 * var(--u)); padding-right: calc(34 * var(--u)); clip-path: polygon(0 0, calc(100% - 20 * var(--u)) 0, 100% 100%, 0 100%); }
      .mirror .plate { border-radius: 0; background: ${FLAT}; margin-left: calc(-9 * var(--u)); padding-left: calc(34 * var(--u)); clip-path: polygon(calc(20 * var(--u)) 0, 100% 0, 100% 100%, 0 100%); }
      .badges { gap: 0; }
      .badge:not(:first-child) { margin-left: calc(-9 * var(--u)); }
      .mirror .badge:not(:first-child) { margin: 0 calc(-9 * var(--u)) 0 0; }
      .badge { border-radius: 0; padding: 0 calc(8 * var(--u)); clip-path: polygon(0 0, calc(100% - 18.6 * var(--u)) 0, 100% 100%, calc(18.6 * var(--u)) 100%); }
      .mirror .badge { clip-path: polygon(calc(18.6 * var(--u)) 0, 100% 0, calc(100% - 18.6 * var(--u)) 100%, 0 100%); }
      .badge .word { font-size: calc(38 * var(--u)); }
    `,
    boost: `
      .disc { fill: ${FLAT}; }
      circle { stroke-linecap: butt; }
      .ring .value { font-size: min(48cqw, 48cqh); }
      .bar .dial { position: relative; padding: 0; clip-path: polygon(min(40cqh, 20cqw) 0, 100% 0, 100% 100%, 0 100%); }
      .bar .rail { position: absolute; inset: 0; height: 100%; border-radius: 0; background: none; }
      .bar .fill { border-radius: 0; }
      .bar .value { position: relative; margin-left: auto; padding-right: 0.25em; font-size: min(80cqh, 20cqw); }
    `,
    player: `
      .panel { clip-path: polygon(0 0, calc(100% - 62 * var(--u)) 0, 100% 100%, 0 100%); }
      .top { padding-right: calc(76 * var(--u)); }
      .name, .boost { font-size: calc(36 * var(--u)); }
      .number { font-size: calc(30 * var(--u)); }
      .title { margin-top: 0; font-size: calc(15 * var(--u)); font-weight: 400; }
      .stats { padding-right: calc(34 * var(--u)); }
      .fill { background: color-mix(in srgb, var(--team) 60%, #fff); }
    `,
    goal: `
      .panel { clip-path: polygon(0 0, calc(100% - 60 * var(--u)) 0, 100% 100%, 0 100%); }
      .title { font-style: normal; font-size: calc(96 * var(--u)); padding-right: calc(70 * var(--u)); clip-path: polygon(0 0, calc(100% - 60 * var(--u)) 0, 100% 100%, 0 100%); }
      .scorer { font-size: calc(58 * var(--u) * var(--fit, 1)); }
      .assist { font-size: calc(32 * var(--u) * var(--fit, 1)); }
      .speed { font-size: calc(42 * var(--u)); padding-right: calc(70 * var(--u)); }
    `,
    feed: `
      .line { border-left-width: calc(16 * var(--u)); font-size: calc(54 * var(--u)); padding-right: calc(60 * var(--u)); clip-path: polygon(0 0, calc(100% - 40 * var(--u)) 0, 100% 100%, 0 100%); }
      .right .line { border-left: 0; border-right: calc(16 * var(--u)) solid var(--team); padding: 0 calc(24 * var(--u)) 0 calc(60 * var(--u)); clip-path: polygon(calc(40 * var(--u)) 0, 100% 0, 100% 100%, 0 100%); }
    `,
    title: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 40 * var(--u)) 100%, calc(40 * var(--u)) 100%); padding: 0 calc(44 * var(--u)); }
      .team .panel { background: var(--team); }
      .cut { font-size: calc(80 * var(--u) * var(--fit, 1)); }
    `,
    transition: `
      .root { --lean: 17deg; }
      .first > div { background: ${FLAT}; }
      .second > div { background: #fff; }
      .third > div { background: var(--team); }
      .word { font-size: calc(44 * var(--u) * var(--fit, 1)); font-weight: 400; }
      .line { font-size: calc(8 * var(--u)); }
      .band .word { font-size: calc(26 * var(--u) * var(--fit, 1)); }
    `,
    summary: `
      .result { font-size: calc(12 * var(--u) * var(--fit, 1)); font-weight: 400; }
      .team { background: var(--team); color: var(--on-team); }
      .team.blue { clip-path: polygon(0 0, 100% 0, 100% 100%, calc(4 * var(--u)) 100%); }
      .team.orange { clip-path: polygon(0 0, 100% 0, calc(100% - 4 * var(--u)) 100%, 0 100%); }
      .team .name { font-size: calc(7 * var(--u) * var(--fit, 1)); }
      .goals { color: inherit; font-size: calc(13 * var(--u)); font-weight: 400; }
      .row { clip-path: polygon(0 0, calc(100% - 2.6 * var(--u)) 0, 100% 100%, 0 100%); }
      .row.head { background: var(--team); }
      .row .who, .row .stat { font-size: calc(4.4 * var(--u)); }
      .row.head .stat { font-size: calc(2.6 * var(--u)); font-weight: 400; }
      .bar { font-size: calc(3.4 * var(--u)); }
      .bar .label { font-size: calc(2.4 * var(--u)); }
      .tile .number { font-size: calc(15 * var(--u)); font-weight: 400; }
      .tile .label { font-size: calc(3.8 * var(--u)); }
    `,
  },
} satisfies Theme;
