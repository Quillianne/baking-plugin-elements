/** Made for this plugin: ink on paper, flat colours and very large letters. */

import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2?url";
import instrument from "@fontsource/instrument-sans/files/instrument-sans-latin-700-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const INK = "background: var(--text); color: var(--background);";
const TEAM = "background: var(--team); color: var(--paper);";
const BIG = "font-family: var(--numbers); font-weight: 400; text-transform: uppercase;";

export default {
  name: t("Poster", "Affiche"),
  fonts: { main: ["Baking Instrument Sans", instrument], numbers: ["Baking Anton", anton] },
  colors: { text: "#15120f", background: "#f5efe3" },
  css: {
    all: `
      .root { --paper: #f5efe3; --radius: 0px !important; }
      .panel, .plate { border-radius: 0; }
      .marks i { background: color-mix(in srgb, currentColor 22%, transparent); }
      .marks .won { background: var(--team); }
    `,
    scoreboard: `
      .panel { background: none; overflow: visible; align-items: flex-start; }
      .edge { display: none; }
      .side { align-items: flex-start; }
      .name { align-self: flex-start; height: calc(56 * var(--u)); line-height: calc(56 * var(--u)); padding: 0 calc(22 * var(--u)); ${INK} ${BIG} font-size: calc(31 * var(--u) * var(--fit, 1)); letter-spacing: 0; }
      .name.two { line-height: 1.1; padding-top: calc(4 * var(--u)); }
      .logo { height: calc(56 * var(--u)); padding: calc(5 * var(--u)); ${INK} }
      .score { height: 100%; min-width: calc(96 * var(--u)); padding: 0; ${TEAM} ${BIG} font-size: calc(80 * var(--u)); }
      .clock { height: calc(75 * var(--u)); min-width: calc(166 * var(--u)); background: var(--background); ${BIG} font-size: calc(50 * var(--u)); }
    `,
    "team-score": `.panel { --front: var(--paper) !important; } span { ${BIG} }`,
    clock: `span { ${BIG} }`,
    table: `
      .line.head { ${TEAM} }
      .line.player { border: 0; border-bottom: calc(4 * var(--u)) solid var(--text); }
      .mirror .line.player { border-right: 0; }
      .line.followed { ${TEAM} }
      .line.followed .fill { background: var(--paper); }
      .name, .boost { ${BIG} }
      .player .stat { ${BIG} }
    `,
    columns: `
      .root { --ink: #15120f; color: var(--paper); }
      .column { border-radius: 0; background: color-mix(in srgb, var(--ink) 85%, transparent); }
      .value, .who { ${BIG} }
      .out { background: repeating-linear-gradient(135deg, var(--ink) 0 calc(14 * var(--u)), #3a342e calc(14 * var(--u)) calc(28 * var(--u))); }
      .followed::after { box-shadow: inset 0 calc(-8 * var(--u)) var(--paper); }
    `,
    actions: `
      .plate, .mirror .plate { background: var(--background); border-radius: 0; ${BIG} }
      .dial .disc { fill: var(--text); }
      .dial .track { stroke: #ffffff33; }
      .value { color: var(--paper); ${BIG} }
      .badge { border-radius: 0; ${BIG} }
    `,
    boost: `
      .value, .speed { ${BIG} }
      .rail, .fill { border-radius: 0; }
      circle { stroke-linecap: butt; }
    `,
    player: `
      .panel { background: none; overflow: visible; }
      .top { flex: 52; align-items: stretch; gap: 0; padding: 0; background: none; color: inherit; }
      .name { ${TEAM} ${BIG} font-size: calc(42 * var(--u)); line-height: 1.1; padding: calc(5 * var(--u)) calc(20 * var(--u)) 0; }
      .boost { margin-left: auto; align-self: flex-end; padding: calc(4 * var(--u)) calc(16 * var(--u)); ${INK} ${BIG} font-size: calc(30 * var(--u)); }
      .rail { height: calc(12 * var(--u)); background: color-mix(in srgb, var(--text) 85%, #fff); }
      .fill { background: var(--team); }
      .stats { flex: 42; padding-bottom: calc(3 * var(--u)); background: var(--background); }
      .stat { display: flex; flex-direction: row-reverse; align-items: baseline; justify-content: center; gap: calc(6 * var(--u)); }
      .number { ${BIG} font-size: calc(25 * var(--u)); }
      .title { opacity: 1; text-transform: lowercase; font-size: calc(12.5 * var(--u)); }
    `,
    goal: `
      .title { ${TEAM} ${BIG} font-style: normal; }
      .who { display: flex; align-items: baseline; gap: calc(26 * var(--u)); }
      .scorer { ${BIG} font-size: calc(58 * var(--u) * var(--fit, 1)); color: var(--team); flex: none; max-width: 75%; }
      .assist { font-size: calc(26 * var(--u) * var(--fit, 1)); opacity: 1; min-width: 0; }
      .speed { ${BIG} font-size: calc(44 * var(--u)); }
    `,
    feed: `.line { border: 0; padding-left: 0; ${BIG} } .line .cut:first-child { ${TEAM} height: 100%; display: flex; align-items: center; padding: 0 calc(24 * var(--u)); } .right .line { border: 0; } .action { font-family: var(--font); text-transform: none; opacity: 1; }`,
    title: `.cut { ${BIG} } .panel { ${INK} } .team .panel { ${TEAM} }`,
    transition: `
      .root { --lean: 0deg; }
      .first > div { background: var(--paper); }
      .second > div { background: #15120f; }
      .third > div { background: var(--team); }
      .words { display: block; color: var(--paper); }
      .word { position: absolute; left: calc(6 * var(--u)); top: calc(6 * var(--u)); max-width: calc(165 * var(--u)); ${BIG} font-size: calc(64 * var(--u) * var(--fit, 1)); line-height: 1.15; }
      .word::before { content: attr(data-word); position: absolute; left: calc(-12 * var(--u)); top: calc(-30 * var(--u)); font-size: 1.45em; opacity: 0.13; }
      .line { position: static; }
      .scorer { position: absolute; right: calc(8 * var(--u)); bottom: calc(12 * var(--u)); max-width: 80%; transform: rotate(-5deg); padding: calc(2 * var(--u)) calc(4 * var(--u)) calc(1 * var(--u)); background: #15120f; ${BIG} font-size: calc(16 * var(--u)); line-height: 1.15; }
      .assist { position: absolute; right: calc(11 * var(--u)); bottom: calc(6.5 * var(--u)); transform: rotate(-5deg); padding: calc(1 * var(--u)) calc(2.4 * var(--u)); background: var(--paper); color: #15120f; font-size: calc(3.3 * var(--u)); }
      .speed { position: absolute; right: calc(8 * var(--u)); top: calc(8 * var(--u)); opacity: 1; ${BIG} font-size: calc(10 * var(--u)); }
      .band .word { position: static; font-size: calc(20 * var(--u) * var(--fit, 1)); }
      .band .words { display: flex; }
      .band .word::before { content: none; }
      .band .scorer, .band .assist, .band .speed { position: static; }
      .band .scorer { font-size: calc(9 * var(--u)); }
    `,
    summary: `
      .screen { background: var(--background); }
      .screen:not(.mine) { display: grid; grid-template: calc(21 * var(--u)) 1fr / calc(43 * var(--u)) 1fr calc(43 * var(--u)); gap: calc(9 * var(--u)) calc(6 * var(--u)); padding: 0 calc(5.5 * var(--u)) calc(6 * var(--u)); align-items: start; }
      .screen:not(.mine) .result { display: none; }
      .screen:not(.mine) .final { grid-column: 1 / -1; margin: 0 calc(-5.5 * var(--u)); height: 100%; gap: 0; }
      .screen:not(.mine) .body { display: contents; }
      .screen > .marks { top: calc(25 * var(--u)); }
      .final { gap: 0; }
      .team { ${TEAM} }
      .team.blue { padding-right: 0; } .team.orange { padding-left: 0; }
      .team .name { ${BIG} font-size: calc(11.4 * var(--u) * var(--fit, 1)); line-height: 1.2; }
      .goals { height: 100%; min-width: calc(19 * var(--u)); display: grid; place-items: center; background: #15120f; color: var(--paper); ${BIG} font-size: calc(16 * var(--u)); }
      .mine .goals { font-size: calc(9 * var(--u)); min-width: calc(13 * var(--u)); } .mine .team .name { font-size: calc(6 * var(--u) * var(--fit, 1)); }
      .lost { opacity: 1; }
      .screen:not(.mine) .final::after { content: "-"; position: absolute; left: 50%; top: 0; height: calc(21 * var(--u)); display: grid; place-items: center; translate: -50% 0; color: var(--paper); ${BIG} font-size: calc(14 * var(--u)); }
      .list:first-child { grid-column: 1; } .list:last-child { grid-column: 3; }
      .screen:not(.mine) .list, .screen:not(.mine) .bars { grid-row: 2; }
      .row { background: none; }
      .screen:not(.mine) .row:not(.head) { flex: none; display: grid; grid-template-columns: 1fr auto; padding: calc(1.4 * var(--u)) 0; border-bottom: calc(0.4 * var(--u)) solid var(--text); row-gap: calc(0.8 * var(--u)); }
      .row .who { ${BIG} font-size: calc(5.6 * var(--u)); line-height: 1.15; }
      .row .stat { width: auto; }
      .row .stat:nth-child(2) { ${BIG} font-size: calc(5.6 * var(--u)); color: var(--team); line-height: 1.15; }
      .row .stat:nth-child(n + 3) { grid-column: 1 / -1; display: flex; justify-content: space-between; font-size: calc(2.3 * var(--u)); }
      .row .stat:nth-child(n + 3)::before { content: attr(data-title); }
      .list:last-child .stat:nth-child(n + 3) { flex-direction: row-reverse; }
      .list:last-child .who { order: 1; text-align: right; }
      .list:last-child .row:not(.head) { grid-template-columns: auto 1fr; }
      .list:last-child .stat:nth-child(n + 3) { order: 2; }
      .best .who::after { ${TEAM} border-radius: 0; font-size: 0.45em; font-family: var(--font); }
      .row.head, .mine > .marks { display: none; }
      .bars, .bars.two { grid-column: 2; display: grid; grid-template: none; grid-auto-flow: row; gap: calc(2.6 * var(--u)); }
      .bar { grid-template-columns: 1fr auto 1fr; row-gap: calc(0.6 * var(--u)); align-items: end; }
      .bar > .count { grid-row: 1; text-align: left; ${BIG} font-size: calc(4.2 * var(--u)); }
      .bar > .count.orange { grid-column: 3; text-align: right; }
      .bar .label { font-size: calc(2.5 * var(--u)); opacity: 1; }
      .share { grid-column: 1 / -1; }
      .rail { height: calc(2.2 * var(--u)); }
      .tile { ${INK} } .tile .number { ${BIG} }
      .mine .result { ${BIG} color: var(--team); }
      .intro { align-items: flex-start; justify-content: space-between; background: linear-gradient(90deg, var(--team) 83%, var(--rival, #15120f) 0); color: var(--paper); text-align: left; padding: calc(5 * var(--u)) calc(6.5 * var(--u)); }
      .intro .word { ${BIG} font-size: calc(11 * var(--u)); opacity: 0.55; line-height: 1.1; }
      .intro .winner { ${BIG} max-width: calc(138 * var(--u)); font-size: calc(33 * var(--u) * var(--fit, 1)); line-height: 1.15; }
      .intro .end { display: flex; align-items: flex-end; gap: calc(4 * var(--u)); }
      .intro .last { background: var(--paper); color: #15120f; ${BIG} font-size: calc(23 * var(--u)); line-height: 1.1; padding: calc(2 * var(--u)) calc(5 * var(--u)) calc(1 * var(--u)); }
      .intro .marks .won { background: var(--paper); }
      .intro .hero { position: absolute; right: calc(5.5 * var(--u)); bottom: calc(6 * var(--u)); min-width: calc(38 * var(--u)); background: #15120f; padding: calc(3 * var(--u)) calc(3.4 * var(--u)) calc(2 * var(--u)); font-size: calc(2.6 * var(--u)); }
      .intro .hero .name { ${BIG} font-size: calc(11 * var(--u)); line-height: 1.2; }
    `,
    series: `.panel { background: #15120f; color: var(--paper); padding: 0 calc(18 * var(--u)); } .marks { gap: calc(8 * var(--u)); } .marks i { flex: 1; height: calc(16 * var(--u)); }`,
    versus: `
      .root { --u: min(6.6cqh, 2.1cqw); }
      .panel { padding: 0 calc(3 * var(--u)); background: var(--background); }
      .bar { grid-template-columns: 1fr 1fr; }
      .bar .label { grid-column: 1 / -1; opacity: 1; font-size: calc(3.7 * var(--u)); letter-spacing: -0.02em; }
      .bar > .count, .bar > .count.orange { grid-area: 2 / 1; z-index: 1; padding: 0 calc(1.4 * var(--u)); color: var(--paper); ${BIG} }
      .bar > .count.orange { grid-column: 2; }
      .share { grid-row: 2; }
      .share::after { content: none; }
      .rail { height: calc(6.4 * var(--u)); }
    `,
    waiting: `
      .screen { display: block; padding: 0; text-align: left; background: var(--background); }
      .event, .numbers .event { position: absolute; left: calc(5.5 * var(--u)); right: calc(5.5 * var(--u)); top: calc(4.6 * var(--u)); max-width: none; display: flex; align-items: center; justify-content: space-between; gap: calc(4 * var(--u)); }
      .event .name { min-width: 0; ${BIG} line-height: 1.2; }
      .event .stage { margin: 0; flex: none; opacity: 1; font-size: calc(3.2 * var(--u)); }
      .count .word { position: absolute; left: calc(5.8 * var(--u)); top: calc(14 * var(--u)); opacity: 1; text-transform: none; }
      .count .time { position: absolute; left: calc(4.4 * var(--u)); top: calc(17 * var(--u)); ${BIG} font-size: calc(58 * var(--u)); letter-spacing: -0.02em; line-height: 1.1; }
      .count .soon { position: absolute; left: calc(5.5 * var(--u)); top: calc(20 * var(--u)); max-width: calc(110 * var(--u)); ${BIG} font-size: calc(26 * var(--u)); line-height: 1.3; }
      .alone .count .soon { max-width: calc(166 * var(--u)); }
      .teams { position: absolute; right: 0; top: calc(17.6 * var(--u)); width: calc(52 * var(--u)); flex-direction: column; align-items: stretch; gap: 0; }
      .teams .team, .teams .team.orange { flex: none; height: calc(19.4 * var(--u)); padding: 0 calc(4 * var(--u)); gap: calc(2 * var(--u)); flex-direction: row; ${TEAM} }
      .team .name, .team.orange .name { text-align: left; ${BIG} font-size: calc(10 * var(--u) * var(--fit, 1)); line-height: 1.2; }
      .score { order: 3; text-align: left; padding: calc(2 * var(--u)) calc(4 * var(--u)) calc(6.4 * var(--u)); background: #15120f; color: var(--paper); ${BIG} font-size: calc(6 * var(--u)); line-height: 1.1; }
      .screen > .marks { position: absolute; right: calc(4 * var(--u)); top: calc(66 * var(--u)); width: calc(44 * var(--u)); color: var(--paper); }
      .numbers > .count { position: static; text-align: left; }
      .numbers > .count .time { font-size: calc(30 * var(--u)); }
      .numbers > .count .word { font-size: calc(3.4 * var(--u)); }
      .numbers > .count .soon { font-size: calc(13 * var(--u)); top: calc(19 * var(--u)); }
      .past { position: absolute; left: calc(5.5 * var(--u)); width: calc(112 * var(--u)); top: calc(52 * var(--u)); gap: calc(2 * var(--u)); }
      .past .which { text-transform: none; opacity: 1; }
      .bars { gap: calc(3 * var(--u)) calc(5 * var(--u)); }
      .bar > .count { ${BIG} } .bar .label { text-transform: none; opacity: 1; font-size: calc(2.3 * var(--u)); }
      .next { position: absolute; left: 0; right: 0; bottom: 0; max-width: none; height: calc(15.7 * var(--u)); justify-content: flex-start; padding: 0 calc(5.5 * var(--u)); background: #15120f; color: var(--paper); gap: calc(4 * var(--u)); }
      .next .cut { ${BIG} font-size: calc(7.8 * var(--u)); }
      .next .word { opacity: 1; text-transform: none; }
    `,
    pill: `
      .pill, .replay { border-radius: 0 !important; }
      .goals, .clock, .goal .word, .scorer, .value { ${BIG} }
      .goals, .replay .scorer { color: var(--team); }
      .track, .level, .rail { border-radius: 0 !important; }
    `,
  },
} satisfies Theme;
