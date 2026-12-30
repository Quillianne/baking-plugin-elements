/**
 * Adapted from RL Stats, by benguedj, under the MIT licence:
 * https://github.com/benguedj/RL_Stats
 */

import barlow from "@fontsource/barlow-condensed/files/barlow-condensed-latin-700-italic.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const EDGE = "inset 0 0 0 max(1px, calc(2.5 * var(--u, 1px))) #6e8cc073";
/** The slanted line between two parts. */
const slash = (side: "left" | "right") =>
  `background: linear-gradient(105deg, transparent calc(50% - 1.5px), #6e8cc0a6 calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)) ${side} center / calc(36 * var(--u)) 56% no-repeat;`;
const bright = "color: color-mix(in srgb, var(--team) 72%, #fff);";

export default {
  name: t("Capsule", "Capsule"),
  fonts: { main: ["Baking Barlow Condensed Italic", barlow] },
  css: {
    all: `
      .root { filter: drop-shadow(0 3px 6px #00000080); }
      .panel { border-radius: 9999px; box-shadow: ${EDGE}; }
    `,
    scoreboard: `
      .side { padding: 0 calc(26 * var(--u)); }
      .edge { display: none; }
      .name { font-size: calc(46 * var(--u) * var(--fit, 1)); }
      .side.blue .name { text-align: right; }
      .side.orange .name { text-align: left; }
      .score { min-width: calc(90 * var(--u)); ${bright} background: none; font-size: calc(80 * var(--u)); }
      .clock { font-size: calc(62 * var(--u)); background:
        linear-gradient(105deg, transparent calc(50% - 1.5px), #6e8cc0a6 calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)) left center / calc(30 * var(--u)) 60% no-repeat,
        linear-gradient(105deg, transparent calc(50% - 1.5px), #6e8cc0a6 calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)) right center / calc(30 * var(--u)) 60% no-repeat; }
    `,
    "team-score": `.panel { background: var(--background); ${bright} } span { font-size: min(84cqh, 70cqw); }`,
    clock: `span { font-size: min(78cqh, 32cqw); }`,
    table: `
      .panel { background: none; box-shadow: none; border-radius: 0; overflow: visible; }
      .line { border-radius: 9999px; overflow: hidden; }
      .line.player { border: 0; padding: 0 calc(40 * var(--u)); margin-top: calc(8 * var(--u)); height: calc(var(--row) - 8 * var(--u)); background: var(--background); box-shadow: ${EDGE}; }
      .mirror .line.player { border: 0; }
      .line.head { background: color-mix(in srgb, var(--team) 22%, var(--background)); ${bright} padding: 0 calc(40 * var(--u)); }
      .head .name { font-size: calc(38 * var(--u)); }
      .head .stat { font-size: calc(27 * var(--u)); }
      .line.followed { background: linear-gradient(90deg, color-mix(in srgb, var(--team) 70%, transparent), color-mix(in srgb, var(--team) 25%, transparent)), var(--background); }
      .name { font-size: calc(46 * var(--u)); }
      .stat { font-size: calc(44 * var(--u)); }
      .boost { font-size: calc(48 * var(--u)); ${bright} }
      .followed .boost { color: inherit; }
      .bar { height: calc(9 * var(--u)); background: none; }
    `,
    columns: `
      .column { border-radius: 9999px; box-shadow: ${EDGE}; }
      .value { top: calc(22 * var(--u)); font-size: calc(42 * var(--u)); }
      .who { font-size: calc(32 * var(--u)); }
      .who, .followed .who { bottom: calc(26 * var(--u)); width: calc(150 * var(--u)); }
      .followed::after { box-shadow: inset 0 0 0 calc(5 * var(--u)) var(--text); }
    `,
    actions: `
      .beside { --drop: 8; }
      .plate { border-radius: 0 9999px 9999px 0; background: var(--background); font-size: calc(42 * var(--u)); }
      .mirror .plate { border-radius: 9999px 0 0 9999px; background: var(--background); }
    `,
    boost: `.ring .value { font-size: min(44cqw, 44cqh); } .track, .level { stroke-width: 6; }`,
    player: `
      .panel { border-radius: calc(34 * var(--u)); }
      .top { background: none; color: var(--text); padding: calc(4 * var(--u)) calc(28 * var(--u)) 0; }
      .name { font-size: calc(35 * var(--u)); }
      .boost { font-size: calc(38 * var(--u)); ${bright} }
      .rail { margin: 0 calc(26 * var(--u)); height: calc(5 * var(--u)); border-radius: 99px; overflow: hidden; }
      .fill { background: var(--team); border-radius: 99px; }
      .stats { padding: 0 calc(18 * var(--u)); }
      .stat + .stat { ${slash("left")} }
      .number { font-size: calc(30 * var(--u)); }
      .title { margin-top: 0; font-size: calc(14 * var(--u)); }
    `,
    goal: `
      .title { background: none; ${bright} font-size: calc(78 * var(--u)); padding: 0 calc(46 * var(--u)) 0 calc(54 * var(--u)); ${slash("right")} }
      .who { padding-left: calc(14 * var(--u)); }
      .scorer { font-size: calc(46 * var(--u) * var(--fit, 1)); }
      .assist { font-size: calc(26 * var(--u) * var(--fit, 1)); }
      .speed { font-size: calc(36 * var(--u)); padding-right: calc(54 * var(--u)); }
    `,
    feed: `.line { border: 0; padding: 0 calc(38 * var(--u)); font-size: calc(46 * var(--u)); } .line > .cut:first-child { ${bright} }`,
    title: `
      .team .panel { background: color-mix(in srgb, var(--team) 22%, var(--background)); ${bright} }
      .cut { font-size: calc(68 * var(--u) * var(--fit, 1)); }
    `,
    transition: `
      .root { --lean: -15deg; }
      .first > div { background: #6e8cc0; }
      .second > div { background: var(--background); }
      .word { padding-right: 0.08em; }
    `,
    summary: `
      .panel { box-shadow: inset 0 0 0 calc(0.25 * var(--u)) #6e8cc073; }
      .team, .row { padding: 0 calc(5 * var(--u)); }
      .row.head { background: none; box-shadow: none; ${bright} }
      .tile { border-radius: calc(5 * var(--u)); }
      .tile .number { ${bright} }
      .row .who, .row .stat { font-size: calc(3.8 * var(--u)); }
      .row.head .stat { font-size: calc(2.3 * var(--u)); }
      .rail { border-radius: 99px; }
    `,
    series: `.panel, .marks i { border-radius: 99px; }`,
    versus: `.panel, .rail { border-radius: 99px; }`,
    waiting: `.panel, .rail, .marks i { border-radius: 99px; }`,
  },
} satisfies Theme;
