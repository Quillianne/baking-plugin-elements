/** Made for this plugin: a single dark, round shape, and light colours. */

import mono from "@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2?url";
import unbounded from "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const TINT = "color: color-mix(in srgb, var(--team) 85%, #fff);";
const NUMBER = "font-family: var(--numbers); font-weight: 500;";
const SOFT = "color-mix(in srgb, var(--text) 6%, transparent)";

export default {
  name: t("Pill", "Pastille"),
  fonts: { main: ["Baking Unbounded", unbounded], numbers: ["Baking DM Mono", mono] },
  colors: { text: "#ffffff", background: "#0e0e12" },
  css: {
    all: `
      .root { --radius: 99px !important; }
      .panel { border-radius: var(--radius); }
      .marks i { border-radius: 99px; }
      .rail { border-radius: 99px; gap: calc(0.5 * var(--u)); }
    `,
    scoreboard: `
      .panel { padding: 0 calc(14 * var(--u)); }
      .edge { display: none; }
      .name { text-transform: none; letter-spacing: -0.02em; font-size: calc(30 * var(--u) * var(--fit, 1)); font-weight: 600; }
      .score { min-width: calc(80 * var(--u)); padding: 0; background: none; ${TINT} font-size: calc(54 * var(--u)); font-weight: 700; }
      .clock { min-width: calc(170 * var(--u)); ${NUMBER} font-size: calc(42 * var(--u)); }
    `,
    "team-score": `span { font-size: min(62cqh, 50cqw); font-weight: 700; }`,
    clock: `span { ${NUMBER} font-size: min(58cqh, 25cqw); }`,
    table: `
      .panel { background: none; border-radius: 0; }
      .line.head, .line.player { border: 0 !important; border-radius: 99px; background: var(--background); height: calc(var(--row) - 8 * var(--u)); margin-top: calc(8 * var(--u)); padding: 0 calc(34 * var(--u)); }
      .line.head { height: calc(0.6 * var(--row) - 8 * var(--u)); ${TINT} }
      .head .name { text-transform: none; }
      .line.followed { box-shadow: inset 0 0 0 calc(4 * var(--u)) var(--team); }
      .name { font-size: calc(29 * var(--u)); font-weight: 500; }
      .stat, .boost { ${NUMBER} font-size: calc(34 * var(--u)); }
      .head .stat { font-family: var(--font); font-size: calc(17 * var(--u)); }
      .bar { left: calc(34 * var(--u)); right: calc(34 * var(--u)); bottom: calc(10 * var(--u)); height: calc(8 * var(--u)); border-radius: 99px; overflow: hidden; }
      .player:has(.bar:not([hidden])) > :not(.bar) { translate: 0 calc(-7 * var(--u)); }
    `,
    columns: `
      .column { border-radius: calc(46 * var(--u)); }
      .value { ${NUMBER} font-size: calc(34 * var(--u)); top: calc(22 * var(--u)); }
      .out .value { font-size: calc(60 * var(--u)); }
      .who { font-size: calc(21 * var(--u)); font-weight: 500; }
      .who, .followed .who { bottom: calc(26 * var(--u)); width: calc(150 * var(--u)); }
      .followed::after { box-shadow: inset 0 0 0 calc(5 * var(--u)) var(--text); }
    `,
    actions: `
      .beside { --drop: 8; }
      .plate, .mirror .plate { background: var(--background); border-radius: 99px; font-size: calc(26 * var(--u)); font-weight: 500; }
      .value { ${NUMBER} }
      .badge { border-radius: 99px; }
      .badge .word { font-size: calc(24 * var(--u)); }
    `,
    boost: `
      .value { font-weight: 700; } .ring .value { font-size: min(28cqw, 28cqh); }
      .speed { ${NUMBER} }
    `,
    player: `
      .panel { border-radius: calc(44 * var(--u)); padding: calc(8 * var(--u)) calc(16 * var(--u)); }
      .top { background: none; color: inherit; }
      .name { ${TINT} font-size: calc(25 * var(--u)); }
      .boost, .number { ${NUMBER} }
      .rail { margin: 0 calc(18 * var(--u)); overflow: hidden; }
      .fill { background: var(--team); border-radius: 99px; }
      .title { text-transform: none; font-weight: 400; font-size: calc(10 * var(--u)); }
    `,
    goal: `
      .panel { background: linear-gradient(100deg, color-mix(in srgb, var(--team) 75%, #000), var(--team) 55%, color-mix(in srgb, var(--team) 65%, #fff)); color: var(--on-team); }
      .title { background: none; font-style: normal; text-transform: none; font-size: calc(44 * var(--u)); padding-left: calc(46 * var(--u)); }
      .scorer { font-size: calc(32 * var(--u) * var(--fit, 1)); }
      .assist { font-size: calc(17 * var(--u) * var(--fit, 1)); font-weight: 500; }
      .speed { ${NUMBER} padding-right: calc(46 * var(--u)); }
    `,
    feed: `.line, .right .line { border: 0; padding: 0 calc(36 * var(--u)); font-size: calc(31 * var(--u)); font-weight: 500; } .line .cut:first-child { ${TINT} }`,
    title: `.cut { font-size: calc(40 * var(--u) * var(--fit, 1)); font-weight: 600; }`,
    transition: `
      .first > div { background: #0e0e12; }
      .second > div { background: color-mix(in srgb, var(--team) 55%, #fff); }
      .third > div { background: linear-gradient(100deg, color-mix(in srgb, var(--team) 75%, #000), var(--team) 55%, color-mix(in srgb, var(--team) 65%, #fff)); }
      .word { text-transform: none; letter-spacing: -0.03em; font-size: calc(28 * var(--u) * var(--fit, 1)); font-weight: 800; }
      .band .word { font-size: calc(15 * var(--u) * var(--fit, 1)); }
      .speed { ${NUMBER} opacity: 1; }
    `,
    summary: `
      .screen { background: var(--background); border-radius: calc(7.5 * var(--u)); gap: calc(3.4 * var(--u)); padding: calc(5 * var(--u)) calc(7.5 * var(--u)); }
      .screen:not(.mine) .result { display: none; }
      .result { text-transform: none; font-size: calc(7 * var(--u) * var(--fit, 1)); ${TINT} }
      .screen > .marks { top: calc(20.8 * var(--u)); }
      .mine > .marks { display: none; }
      .final { gap: calc(5 * var(--u)); height: calc(14 * var(--u)); position: relative; }
      .final::after { content: ":"; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -58%); font-size: calc(10 * var(--u)); opacity: 0.3; }
      .team { background: none; padding: 0; overflow: visible; }
      .team .name { text-transform: none; ${TINT} font-size: calc(7 * var(--u) * var(--fit, 1)); letter-spacing: -0.03em; }
      .goals { color: var(--text); overflow: visible; line-height: 1; font-size: calc(12 * var(--u)); font-weight: 700; }
      .lost { opacity: 1; } .lost .name { color: color-mix(in srgb, var(--text) 56%, transparent); }
      .row { flex-basis: calc(12.5 * var(--u)); border-radius: calc(2.8 * var(--u)); background: ${SOFT}; padding: 0 calc(3 * var(--u)); }
      .row.head { display: none; }
      .row .who { font-size: calc(2.9 * var(--u)); font-weight: 500; }
      .row .stat { width: auto; margin-left: calc(3 * var(--u)); ${NUMBER} font-size: calc(2.6 * var(--u)); }
      .row .stat:nth-child(2) { order: 9; ${TINT} font-size: calc(3.4 * var(--u)); }
      .row .stat:nth-child(n + 3) { opacity: 0.85; }
      .row .stat:nth-child(n + 3)::after { content: " " attr(data-title); font-size: 0.75em; opacity: 0.8; }
      .best .who::after { background: var(--team); border-radius: 99px; }
      .bars, .bars.two { grid-template: none; grid-auto-flow: row; gap: calc(2.6 * var(--u)); }
      .bar { grid-template-columns: calc(12 * var(--u)) 1fr calc(12 * var(--u)) calc(31 * var(--u)); column-gap: calc(2 * var(--u)); }
      .bar > .count, .bar .share { grid-row: 1; }
      .bar > .count { text-align: left; ${NUMBER} font-size: calc(2.9 * var(--u)); }
      .bar > .count.orange { grid-column: 3; text-align: right; }
      .bar .label { grid-column: 4; text-align: left; font-weight: 400; font-size: calc(2.1 * var(--u)); }
      .rail { height: calc(1.5 * var(--u)); }
      .tile { background: ${SOFT}; border-radius: calc(4 * var(--u)); }
      .tile .number { font-weight: 700; font-size: calc(9 * var(--u)); }
      .tile .label { font-weight: 400; }
      .intro { border-radius: calc(7.5 * var(--u)); } .intro .word, .intro .winner { text-transform: none; }
    `,
    series: `.panel { background: var(--background); } .marks i { flex: 0 0 calc(11 * var(--u)); height: calc(11 * var(--u)); }`,
    versus: `.panel { background: var(--background); padding: 0 calc(10 * var(--u)); } .count { ${TINT} font-weight: 700; font-size: calc(4 * var(--u)); } .bar .label { font-weight: 500; font-size: calc(2.8 * var(--u)); }`,
    waiting: `
      .screen { display: block; padding: 0; text-align: left; background: radial-gradient(ellipse 70% 90% at 12% 100%, var(--blue), transparent 70%), radial-gradient(ellipse 70% 90% at 90% 0%, var(--orange), transparent 70%), #17131f; }
      .event, .numbers .event { position: absolute; left: calc(10 * var(--u)); right: calc(10 * var(--u)); top: calc(8 * var(--u)); max-width: none; display: flex; align-items: baseline; gap: calc(3 * var(--u)); }
      .event .name { min-width: 0; text-transform: none; font-size: calc(3.8 * var(--u) * var(--fit, 1)); font-weight: 600; }
      .event .stage { margin: 0; font-weight: 400; font-size: calc(2.6 * var(--u)); }
      .count .word { position: absolute; left: calc(10 * var(--u)); top: calc(17 * var(--u)); text-transform: none; font-weight: 500; font-size: calc(3 * var(--u)); opacity: 1; }
      .count .time { position: absolute; left: calc(8.4 * var(--u)); top: calc(21 * var(--u)); font-size: calc(36 * var(--u)); font-weight: 800; letter-spacing: -0.03em; }
      .count .soon { position: absolute; left: calc(9.5 * var(--u)); top: calc(24 * var(--u)); max-width: calc(158 * var(--u)); font-size: calc(17 * var(--u)); font-weight: 800; letter-spacing: -0.03em; }
      .teams { position: absolute; left: calc(16.7 * var(--u)); right: calc(16.7 * var(--u)); bottom: calc(15 * var(--u)); height: calc(15.7 * var(--u)); gap: 0; border-radius: 99px; background: var(--background); padding: 0 calc(6.8 * var(--u)); }
      .teams .team { background: none; ${TINT} padding: 0; height: 100%; }
      .team .name { text-transform: none; font-size: calc(4.8 * var(--u) * var(--fit, 1)); letter-spacing: -0.03em; }
      .logo { width: calc(9 * var(--u)); height: calc(9 * var(--u)); }
      .score { background: none; font-size: calc(5.8 * var(--u)); font-weight: 700; padding-bottom: calc(2.6 * var(--u)); }
      .screen > .marks { position: absolute; left: 0; right: 0; bottom: calc(18 * var(--u)); }
      .marks i { flex: 0 0 calc(1.3 * var(--u)); height: calc(1.3 * var(--u)); }
      .next { position: absolute; left: 0; right: 0; bottom: calc(4.5 * var(--u)); max-width: none; background: none; font-size: calc(2.6 * var(--u)); font-weight: 400; }
      .next .word { text-transform: none; }
      .numbers > .count { position: static; text-align: left; }
      .numbers > .count .word { font-size: calc(3 * var(--u)); }
      .numbers > .count .time { font-size: calc(17 * var(--u)); }
      .numbers > .count .soon { font-size: calc(9 * var(--u)); top: calc(20 * var(--u)); }
      .past { position: absolute; left: calc(10 * var(--u)); right: calc(10 * var(--u)); top: calc(43 * var(--u)); gap: calc(2.4 * var(--u)); }
      .past .which { text-transform: none; font-weight: 500; font-size: calc(2.4 * var(--u)); }
      .bar > .count { ${NUMBER} } .bar .label { text-transform: none; font-weight: 400; font-size: calc(2.2 * var(--u)); }
    `,
    pill: `.clock, .value, .detail { ${NUMBER} }`,
  },
} satisfies Theme;
