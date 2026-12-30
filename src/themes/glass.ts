/**
 * Adapted from Habiff Cast, by Habiff, under the MIT licence:
 * https://github.com/vyva360-byte/habiff-cast
 */

import mono from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff2?url";
import jakarta from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2?url";
import { t } from "../lib/text.ts";
import type { Theme } from "../lib/themes.ts";

const PANE = "linear-gradient(180deg, #ffffff17, transparent 70%), var(--background)";
const LINE = "inset 0 0 0 1px #ffffff29";

export default {
  name: t("Glass", "Verre"),
  rounded: true,
  fonts: { main: ["Baking Plus Jakarta Sans", jakarta], numbers: ["Baking JetBrains Mono", mono] },
  css: {
    all: `
      .root { filter: drop-shadow(0 6px 12px #00000066); }
      .panel { background: ${PANE}; box-shadow: ${LINE}; }
      .score, .clock, .boost, .stat, .number, .value, .speed { font-family: var(--numbers); }
    `,
    scoreboard: `
      .panel { border-radius: calc(var(--radius) * 1.5) calc(var(--radius) * 1.5) var(--radius) var(--radius); }
      .side { padding: calc(16 * var(--u)) calc(14 * var(--u)); }
      .edge { width: calc(10 * var(--u)); border-radius: 99px; box-shadow: 0 0 calc(18 * var(--u)) color-mix(in srgb, var(--team) 65%, transparent); }
      .name { text-transform: none; letter-spacing: -0.01em; font-size: calc(38 * var(--u) * var(--fit, 1)); }
      .score { background: none; color: var(--text); text-shadow: 0 0 calc(26 * var(--u)) #ffffff4d; }
      .clock { background: #ffffff12; font-size: calc(48 * var(--u)); box-shadow: inset 1px 0 #ffffff29, inset -1px 0 #ffffff29; }
    `,
    "team-score": `.panel { background: linear-gradient(180deg, #ffffff2e, transparent 70%), var(--back); } span { font-family: var(--numbers); }`,
    clock: `span { font-family: var(--numbers); font-size: min(60cqh, 25cqw); }`,
    table: `
      .panel { background: none; box-shadow: none; overflow: visible; }
      .line.player { border: 0; margin-top: calc(8 * var(--u)); height: calc(var(--row) - 8 * var(--u)); border-radius: calc(var(--radius) * 0.8); background: ${PANE}; box-shadow: ${LINE}; }
      .mirror .line.player { border: 0; }
      .line.head { border-radius: calc(var(--radius) * 0.8); background: linear-gradient(90deg, color-mix(in srgb, var(--team) 80%, transparent), color-mix(in srgb, var(--team) 30%, transparent)), var(--background); color: var(--text); }
      .head .stat { font-family: inherit; opacity: 0.8; }
      .line.followed { background: linear-gradient(180deg, color-mix(in srgb, var(--team) 55%, transparent), color-mix(in srgb, var(--team) 20%, transparent)), var(--background); box-shadow: inset 0 0 0 1px var(--team); }
      .name { font-size: calc(33 * var(--u)); }
      .stat { font-size: calc(32 * var(--u)); }
      .boost { font-size: calc(34 * var(--u)); }
      .bar { left: calc(22 * var(--u)); right: calc(22 * var(--u)); bottom: calc(10 * var(--u)); height: calc(9 * var(--u)); border-radius: 99px; overflow: hidden; }
      .player:has(.bar:not([hidden])) > :not(.bar) { translate: 0 calc(-7 * var(--u)); }
      .fill { border-radius: 99px; background: linear-gradient(90deg, color-mix(in srgb, var(--team) 80%, #000), var(--team)); }
    `,
    columns: `
      .column { border-radius: calc(var(--radius) * 0.8); background: ${PANE}; box-shadow: ${LINE}; }
      .fill { background: linear-gradient(0deg, color-mix(in srgb, var(--team) 80%, #000), var(--team)); }
      .value { font-size: calc(34 * var(--u)); }
      .followed::after { box-shadow: inset 0 0 0 calc(4 * var(--u)) var(--text); }
    `,
    actions: `
      .beside { --drop: 8; }
      .plate { border-radius: var(--radius); background: ${PANE}; box-shadow: ${LINE}; font-size: calc(32 * var(--u)); }
      .mirror .plate { border-radius: var(--radius); background: ${PANE}; }
      .value { font-size: calc(31 * var(--u)); }
    `,
    boost: `.ring .value { font-size: min(31cqw, 31cqh); } .level { filter: drop-shadow(0 0 2px var(--accent)); }`,
    player: `
      .top { background: none; color: var(--text); box-shadow: inset calc(8 * var(--u)) 0 var(--team); }
      .rail { margin: 0 calc(18 * var(--u)); border-radius: 99px; overflow: hidden; }
      .fill { background: linear-gradient(90deg, color-mix(in srgb, var(--team) 80%, #000), var(--team)); border-radius: 99px; }
      .number { font-size: calc(26 * var(--u)); }
    `,
    goal: `
      .panel { border-radius: calc(var(--radius) * 1.6); background: linear-gradient(100deg, var(--team), color-mix(in srgb, var(--team) 72%, #000)); color: var(--on-team); }
      .title { font-style: normal; background: none; letter-spacing: 0.05em; font-size: calc(50 * var(--u)); }
    `,
    feed: `.line { border: 0; border-radius: 99px; padding-left: calc(56 * var(--u)); position: relative; font-size: calc(36 * var(--u)); }
      .line::before { content: ""; position: absolute; left: calc(26 * var(--u)); width: calc(16 * var(--u)); height: calc(16 * var(--u)); border-radius: 50%; background: var(--team); box-shadow: 0 0 calc(14 * var(--u)) var(--team); }`,
    title: `.team .panel { background: linear-gradient(100deg, var(--team), color-mix(in srgb, var(--team) 72%, #000)); }`,
    transition: `
      .root { --lean: 0deg; }
      .first > div { background: linear-gradient(90deg, transparent, #ffffff59); }
      .second > div { background: color-mix(in srgb, var(--team) 60%, transparent); }
      .third > div { background: radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--team) 80%, #fff), var(--team) 45%, color-mix(in srgb, var(--team) 55%, #000)); }
      .word { text-transform: none; letter-spacing: -0.04em; text-shadow: 0 0 0.3em #ffffff66; }
    `,
    summary: `
      .team, .row, .tile { border-radius: calc(var(--radius) * 1.2); }
      .team { box-shadow: ${LINE}, inset 0 calc(-0.6 * var(--u)) var(--team); }
      .result { text-transform: none; letter-spacing: -0.03em; }
      .goals { font-family: var(--numbers); color: var(--text); text-shadow: 0 0 0.3em var(--team); }
      .team .name { text-transform: none; }
      .rail { border-radius: 99px; }
    `,
    series: `.marks i { border-radius: 99px; }`,
    versus: `.rail { border-radius: 99px; }`,
    waiting: `
      .panel { border-radius: calc(var(--radius) * 1.4); }
      .event .name, .team .name, .count .word, .past .which, .bar .label, .next .word { text-transform: none; }
      .time, .count.blue, .count.orange { font-family: var(--numbers); }
      .rail, .marks i { border-radius: 99px; }
    `,
  },
} satisfies Theme;
