/** A match for the tests: two against two, seen by a spectator. */

import type { Car, Match, Player } from "@bakingcore/sdk";

export const car = (changes: Partial<Car> = {}): Car => ({
  speed: 60,
  boost: 50,
  boosting: false,
  onGround: true,
  onWall: false,
  powersliding: false,
  supersonic: false,
  demolished: false,
  demolishedBy: null,
  item: null,
  ...changes,
});

const player = (shortcut: number, name: string, team: number, score: number): Player => ({
  shortcut,
  id: `Steam|${shortcut}|0`,
  name,
  team,
  stats: { score, goals: 1, shots: 2, assists: 0, saves: 3, touches: 20, carTouches: 4, demos: 1 },
  loadout: [],
  car: { value: car({ boost: shortcut * 10 }) },
});

export const match = (changes: Partial<Match> = {}): Match => ({
  key: "test",
  guid: null,
  startedAt: 0,
  joinedInProgress: false,
  phase: "playing",
  paused: false,
  perspective: "spectator",
  localPlayer: null,
  arena: "Stadium_P",
  playlist: null,
  clock: { seconds: 204, overtime: false },
  teams: [
    { number: 0, name: "Blue", score: 2, primaryColor: "#1873FF", secondaryColor: "#E5E5E5" },
    { number: 1, name: "Orange", score: 1, primaryColor: "#C26418", secondaryColor: "#E5E5E5" },
  ],
  players: [
    player(1, "Croissant", 0, 120),
    player(2, "Brioche", 0, 340),
    player(5, "Pretzel", 1, 200),
    player(6, "Strudel", 1, 90),
  ],
  ball: { speed: 60, team: 0 },
  target: { shortcut: 1, name: "Croissant", team: 0 },
  winner: null,
  savedReplay: null,
  replayPosition: null,
  ...changes,
});
