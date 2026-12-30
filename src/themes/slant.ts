/**
 * Adapted from RL Broadcast Kit, by AliBars19, under the MIT licence:
 * https://github.com/AliBars19/rl-broadcast-kit
 */

import chakra from "@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const GLASS = "linear-gradient(180deg, #ffffff1f, transparent 45%), var(--background)";
const PLATE = `
  linear-gradient(105deg, transparent 30%, #ffffff24 42%, transparent 54%),
  linear-gradient(115deg, color-mix(in srgb, var(--team) 78%, #1a2335), color-mix(in srgb, var(--team) 42%, #0b1018))`;
/** Thin lines of light along the top and the bottom. */
const RIMS = `
  linear-gradient(90deg, color-mix(in srgb, var(--team, #fff) 35%, transparent), color-mix(in srgb, var(--team, #fff) 35%, #fff) 45%, color-mix(in srgb, var(--team, #fff) 35%, transparent)) top / 100% 2px no-repeat,
  linear-gradient(90deg, #ffffff1f, #ffffff66 50%, #ffffff1f) bottom / 100% 2px no-repeat`;

export default {
  name: t("Slant", "Biseau"),
  fonts: { main: ["Baking Chakra Petch", chakra] },
  css: {
    all: `
      .root { filter: drop-shadow(0 4px 8px #00000059); }
      .panel { border-radius: 0; background: ${RIMS}, ${GLASS}; }
    `,
    scoreboard: `
      .root { --cut: calc(46 * var(--u)); }
      .panel {
        --team: #fff; clip-path: polygon(0 0, 100% 0, calc(100% - var(--cut)) 100%, var(--cut) 100%);
        background:
          linear-gradient(90deg, var(--blue), #fff 40%, #fff 60%, var(--orange)) top / 100% 2px no-repeat,
          linear-gradient(90deg, #ffffff1f, #ffffff66 50%, #ffffff1f) bottom / 100% 2px no-repeat, ${GLASS};
      }
      .edge { width: calc(110 * var(--u)); background: ${PLATE}; }
      .blue .edge { clip-path: polygon(0 0, 58% 0, 100% 100%, 42% 100%); }
      .orange .edge { clip-path: polygon(42% 0, 100% 0, 58% 100%, 0 100%); }
      .name { padding: 0 calc(8 * var(--u)); }
      .side.blue .name { text-align: right; }
      .side.orange .name { text-align: left; }
      .score { min-width: calc(150 * var(--u)); background: ${PLATE}; color: #fff; }
      .blue .score { clip-path: polygon(0 0, calc(100% - var(--cut)) 0, 100% 100%, var(--cut) 100%); }
      .orange .score { clip-path: polygon(var(--cut) 0, 100% 0, calc(100% - var(--cut)) 100%, 0 100%); }
      .clock { min-width: calc(190 * var(--u)); }
    `,
    "team-score": `.panel { background: ${RIMS}, ${PLATE}; color: #fff; clip-path: polygon(0 0, 82% 0, 100% 100%, 18% 100%); }`,
    clock: `.panel { clip-path: polygon(0 0, 100% 0, 90% 100%, 10% 100%); }`,
    table: `
      .panel { background: none; overflow: visible; }
      .line.player, .line.head { clip-path: polygon(0 0, 100% 0, calc(100% - 26 * var(--u)) 100%, 0 100%); padding-right: calc(40 * var(--u)); }
      .mirror .line.player, .mirror .line.head { clip-path: polygon(0 0, 100% 0, 100% 100%, calc(26 * var(--u)) 100%); padding: 0 calc(22 * var(--u)) 0 calc(40 * var(--u)); }
      .line.head { background: ${PLATE}; color: #fff; }
      .line.player { background: ${RIMS}, ${GLASS}; margin-top: calc(4 * var(--u)); height: calc(var(--row) - 4 * var(--u)); }
      .line.followed { background: ${RIMS}, linear-gradient(90deg, color-mix(in srgb, var(--team) 65%, transparent), transparent 80%), var(--background); }
      .name { text-transform: uppercase; }
      .bar { left: calc(18 * var(--u)); right: calc(50 * var(--u)); bottom: calc(9 * var(--u)); height: calc(8 * var(--u)); }
      .mirror .bar { left: calc(50 * var(--u)); right: calc(18 * var(--u)); }
      .player:has(.bar:not([hidden])) > :not(.bar) { translate: 0 calc(-7 * var(--u)); }
      .fill { background: linear-gradient(180deg, color-mix(in srgb, var(--team) 55%, #fff), var(--team)); }
    `,
    actions: `
      .beside { --drop: 4; }
      .team .name { font-size: calc(33 * var(--u)); }
      /* Plates and badges lean the same way, by a quarter of their height. */
      .plate { border-radius: 0; background: ${GLASS}; text-transform: uppercase; margin-right: calc(-6 * var(--u)); padding-right: calc(28 * var(--u)); clip-path: polygon(0 0, 100% 0, calc(100% - 16.5 * var(--u)) 100%, 0 100%); }
      .mirror .plate { border-radius: 0; background: ${GLASS}; margin-left: calc(-6 * var(--u)); padding-left: calc(28 * var(--u)); clip-path: polygon(calc(16.5 * var(--u)) 0, 100% 0, 100% 100%, 0 100%); }
      .badges { gap: 0; }
      .badge:not(:first-child) { margin-left: calc(-6 * var(--u)); }
      .mirror .badge:not(:first-child) { margin: 0 calc(-6 * var(--u)) 0 0; }
      .badge { border-radius: 0; padding: 0 calc(5 * var(--u)); clip-path: polygon(calc(15.5 * var(--u)) 0, 100% 0, calc(100% - 15.5 * var(--u)) 100%, 0 100%); }
    `,
    boost: `
      circle { stroke-linecap: butt; }
      .bar .dial { clip-path: polygon(0 0, 100% 0, 96% 100%, 4% 100%); }
      .rail { border-radius: 0; clip-path: polygon(0 0, 100% 0, 98% 100%, 2% 100%); }
      .fill { border-radius: 0; }
    `,
    player: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 34 * var(--u)) 100%, 0 100%); }
      .top { background: ${PLATE}; color: #fff; padding-right: calc(34 * var(--u)); }
      .name { text-transform: uppercase; }
      .fill { background: linear-gradient(180deg, color-mix(in srgb, var(--team) 40%, #fff), var(--team)); }
      .stats { padding-right: calc(34 * var(--u)); }
    `,
    goal: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 46 * var(--u)) 100%, calc(46 * var(--u)) 100%); }
      .title { background: ${PLATE}; color: #fff; font-style: normal; padding: 0 calc(66 * var(--u)); clip-path: polygon(0 0, calc(100% - 46 * var(--u)) 0, 100% 100%, calc(46 * var(--u)) 100%); }
      .scorer { text-transform: uppercase; }
      .who { padding-left: calc(8 * var(--u)); }
      .speed { padding-right: calc(66 * var(--u)); }
    `,
    feed: `
      .line { padding-right: calc(46 * var(--u)); clip-path: polygon(0 0, 100% 0, calc(100% - 26 * var(--u)) 100%, 0 100%); text-transform: uppercase; }
      .right .line { clip-path: polygon(0 0, 100% 0, 100% 100%, calc(26 * var(--u)) 100%); border-left: 0; border-right: calc(10 * var(--u)) solid var(--team); padding: 0 calc(24 * var(--u)) 0 calc(46 * var(--u)); }
    `,
    title: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 25 * var(--u)) 100%, calc(25 * var(--u)) 100%); padding: 0 calc(36 * var(--u)); }
      .team .panel { background: ${RIMS}, ${PLATE}; color: #fff; }
      .cut { text-transform: uppercase; }
    `,
    transition: `
      .root { --lean: -18deg; }
      .third > div { background: ${PLATE}; }
      .words { color: #fff; }
    `,
    summary: `
      .team { background: ${PLATE}; color: #fff; }
      .goals { color: #fff; }
      .team.blue { clip-path: polygon(0 0, 100% 0, calc(100% - 4 * var(--u)) 100%, calc(4 * var(--u)) 100%); padding: 0 calc(7 * var(--u)); }
      .team.orange { clip-path: polygon(0 0, 100% 0, calc(100% - 4 * var(--u)) 100%, calc(4 * var(--u)) 100%); padding: 0 calc(7 * var(--u)); }
      .row { padding-right: calc(4 * var(--u)); clip-path: polygon(0 0, 100% 0, calc(100% - 2.4 * var(--u)) 100%, 0 100%); }
      .row.head { background: ${PLATE}; color: #fff; }
      .name, .who { text-transform: uppercase; }
      .rail, .marks i { transform: skewX(-18deg); }
      .tile { clip-path: polygon(0 0, 100% 0, 88% 100%, 12% 100%); }
    `,
    series: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 17 * var(--u)) 100%, calc(17 * var(--u)) 100%); }
      .marks i { transform: skewX(-18deg); }
    `,
    versus: `
      .panel { clip-path: polygon(0 0, 100% 0, calc(100% - 4 * var(--u)) 100%, calc(4 * var(--u)) 100%); }
      .label { text-transform: uppercase; }
      .share { transform: skewX(-18deg); }
    `,
    columns: `
      /* Columns lean like the badges. */
      .root { gap: calc(4 * var(--u)); }
      .column { border-radius: 0; clip-path: polygon(calc(10 * var(--u)) 0, 100% 0, calc(100% - 10 * var(--u)) 100%, 0 100%); background: ${GLASS}; }
      .value { font-size: calc(36 * var(--u)); translate: calc(4 * var(--u)) 0; }
      .who { text-transform: uppercase; }
      .fill { background: linear-gradient(180deg, color-mix(in srgb, var(--team) 55%, #fff), var(--team)); }
    `,
    waiting: `
      .teams .team { background: ${PLATE}; color: #fff; clip-path: polygon(0 0, 100% 0, calc(100% - 5 * var(--u)) 100%, calc(5 * var(--u)) 100%); padding: 0 calc(8 * var(--u)); }
      .score { align-self: stretch; display: grid; place-items: center; }
      .marks i, .share { transform: skewX(-18deg); }
      .next { text-transform: uppercase; clip-path: polygon(0 0, 100% 0, calc(100% - 2.2 * var(--u)) 100%, calc(2.2 * var(--u)) 100%); }
    `,
    pill: `
      .pill, .replay { border-radius: 0 !important; }
      .pill { clip-path: polygon(0 0, 100% 0, calc(100% - 26 * var(--u)) 100%, calc(26 * var(--u)) 100%); }
    `,
  },
} satisfies Theme;
