/**
 * Adapted from RL_Overlay, by tynidev, under the LGPL 3.0:
 * https://github.com/tynidev/RL_Overlay
 */

import barlow from "@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const SOLID = "color-mix(in srgb, var(--background) 60%, #0e1216)";
const FADE = `var(--team), ${SOLID}`;

export default {
  name: t("Arena", "Arène"),
  fonts: { main: ["Baking Barlow Condensed", barlow] },
  css: {
    all: `
      .root { text-shadow: 1px 1px #0e1216e6; text-transform: uppercase; }
      .panel { border-radius: 3px; background: ${SOLID}; }
    `,
    scoreboard: `
      .panel { background: none; border-radius: 3px; }
      .side { background: var(--team); border-bottom: calc(14 * var(--u)) solid ${SOLID}; }
      .edge { display: none; }
      .name { align-self: stretch; margin-top: calc(9 * var(--u)); display: grid; align-items: center; font-size: calc(44 * var(--u) * var(--fit, 1)); }
      .name.two { display: grid; }
      .side.blue .name { text-align: right; border-radius: 0 3px 0 0; background: linear-gradient(45deg, ${FADE}); }
      .side.orange .name { text-align: left; border-radius: 3px 0 0 0; background: linear-gradient(-45deg, ${FADE}); }
      .logo { background: ${SOLID}; margin-top: calc(9 * var(--u)); height: auto; }
      .score { font-size: calc(78 * var(--u)); text-shadow: none; }
      .clock { background: ${SOLID}; font-size: calc(66 * var(--u)); color: color-mix(in srgb, var(--text) 40%, #fff3a0); margin-bottom: calc(6 * var(--u)); border-radius: 0 0 3px 3px; }
    `,
    "team-score": `.panel { background: var(--back); } span { font-size: min(84cqh, 70cqw); }`,
    clock: `span { font-size: min(80cqh, 34cqw); }`,
    table: `
      .panel { background: none; }
      .line.player { border: 0; margin-top: calc(8 * var(--u)); height: calc(var(--row) - 8 * var(--u)); background: ${SOLID}; }
      .mirror .line.player { border: 0; }
      .line.head { background: linear-gradient(90deg, ${FADE}); color: var(--text); }
      .mirror .line.head { background: linear-gradient(270deg, ${FADE}); }
      .line.followed { background: var(--team); color: var(--on-team); text-shadow: none; }
      .followed .bar { background: ${SOLID}; }
      .followed .fill { background: #fff; }
      .name { font-size: calc(46 * var(--u)); }
      .stat { font-size: calc(42 * var(--u)); }
      .boost { font-size: calc(46 * var(--u)); }
    `,
    columns: `
      .column { border-radius: 3px; }
      .value { font-size: calc(46 * var(--u)); }
      .who { font-size: calc(34 * var(--u)); }
    `,
    actions: `
      .beside { --drop: 8; }
      .plate { border-radius: 3px; background: linear-gradient(90deg, ${FADE} 70%); font-size: calc(42 * var(--u)); }
      .mirror .plate { border-radius: 3px; background: linear-gradient(270deg, ${FADE} 70%); }
      .badge { border-radius: 3px; text-shadow: none; }
      circle { stroke-linecap: butt !important; }
    `,
    boost: `
      circle { stroke-linecap: butt; }
      .track, .level { stroke-width: 11; }
      .track { stroke: #000000b3; }
      .ring .value { font-size: min(44cqw, 44cqh); text-shadow: 3px 3px 2px #000000b3; }
      .rail, .fill { border-radius: 0; }
    `,
    player: `
      .top { background: linear-gradient(90deg, ${FADE} 85%); color: var(--text); }
      .name { font-size: calc(33 * var(--u)); }
      .boost { font-size: calc(34 * var(--u)); }
      .number { font-size: calc(31 * var(--u)); }
      .title { margin-top: 0; font-size: calc(13 * var(--u)); }
      .fill { background: var(--team); }
    `,
    goal: `
      .panel { background: linear-gradient(90deg, ${FADE} 65%); }
      .title { font-style: normal; font-size: calc(74 * var(--u)); background: none; color: var(--text); }
      .scorer { font-size: calc(48 * var(--u) * var(--fit, 1)); }
      .assist { font-size: calc(26 * var(--u) * var(--fit, 1)); opacity: 1; }
      .speed { font-size: calc(36 * var(--u)); }
    `,
    feed: `
      .line { border: 0; background: linear-gradient(90deg, ${FADE} 60%); font-size: calc(46 * var(--u)); }
      .right .line { background: linear-gradient(270deg, ${FADE} 60%); }
    `,
    title: `
      .team .panel { background: linear-gradient(90deg, ${SOLID}, var(--team) 25% 75%, ${SOLID}); }
      .cut { font-size: calc(68 * var(--u) * var(--fit, 1)); }
    `,
    transition: `
      .root { --lean: -8deg; }
      .second > div { background: ${SOLID}; }
      .third > div { background: linear-gradient(100deg, ${FADE}); }
    `,
    summary: `
      .team { border-bottom: calc(1.2 * var(--u)) solid ${SOLID}; }
      .team.blue { background: linear-gradient(90deg, ${FADE}); }
      .team.orange { background: linear-gradient(270deg, ${FADE}); }
      .goals { color: #fff; }
      .result { font-size: calc(9.6 * var(--u) * var(--fit, 1)); }
      .row .who, .row .stat { font-size: calc(3.8 * var(--u)); }
      .row.head .stat { font-size: calc(2.2 * var(--u)); }
    `,
  },
} satisfies Theme;
