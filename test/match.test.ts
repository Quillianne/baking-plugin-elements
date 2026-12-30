import { expect, test } from "vitest";
import { readableOn } from "../src/lib/color.ts";
import {
  actionOf,
  boostOf,
  followed,
  formatClock,
  formatSpeed,
  playersOf,
  resolveSide,
} from "../src/lib/match.ts";
import { say } from "../src/lib/text.ts";
import { car, match } from "./example.ts";

test("the clock", () => {
  expect(formatClock({ seconds: 300, overtime: false })).toBe("5:00");
  expect(formatClock({ seconds: 9, overtime: false })).toBe("0:09");
  expect(formatClock({ seconds: 72, overtime: true })).toBe("+1:12");
  expect(formatClock({ seconds: -1, overtime: false })).toBe("0:00");
});

test("the boost is unknown only when the game hides it", () => {
  expect(boostOf({ value: car({ boost: 42 }) })).toBe(42);
  expect(boostOf({ value: car({ boost: 42, demolished: true }) })).toBe(0);
  expect(boostOf({ missing: "noCar" })).toBe(0);
  expect(boostOf({ missing: "hidden" })).toBeUndefined();
});

test("the followed player is the camera's, or else the local one", () => {
  const seen = match();
  expect(followed(seen)?.shortcut).toBe(1);
  expect(followed({ ...seen, target: null })).toBeUndefined();
  expect(followed({ ...seen, target: null, localPlayer: 5 })?.shortcut).toBe(5);
  // As in freeplay.
  expect(followed({ ...seen, target: null, players: seen.players.slice(0, 1) })?.shortcut).toBe(1);
});

test("my team depends on who plays here", () => {
  const seen = match();
  expect(resolveSide(seen, "mine")).toBe("blue");
  expect(resolveSide({ ...seen, localPlayer: 5 }, "mine")).toBe("orange");
  expect(resolveSide({ ...seen, localPlayer: 5 }, "theirs")).toBe("blue");
  expect(resolveSide({ ...seen, localPlayer: 5 }, "blue")).toBe("blue");
});

test("players are listed by team", () => {
  const seen = match();
  const shortcuts = (order: "game" | "score") =>
    playersOf(seen, "blue", order).map(({ shortcut }) => shortcut);
  expect(shortcuts("game")).toEqual([1, 2]);
  expect(shortcuts("score")).toEqual([2, 1]);
});

test("speeds", () => {
  expect(formatSpeed(100.4, "kmh")).toBe("100 km/h");
  expect(formatSpeed(100, "mph")).toBe("62 mph");
});

test("actions are recognised by the names of the game", () => {
  expect(["Goal", "OvertimeGoal", "EpicSave", "Savior", "Demolish", "Assist", "Shot", "MVP"].map(actionOf)).toEqual(
    ["goal", "goal", "save", "save", "demolition", "assist", "shot", "other"],
  );
});

test("text stays readable on any team colour", () => {
  expect(readableOn("#1873FF")).toBe("#ffffff");
  expect(readableOn("#C26418")).toBe("#ffffff");
  expect(readableOn("#ffee00")).toBe("#0b0f17");
});

test("texts follow the language", () => {
  const text = { en: "Goal", fr: "But" };
  expect(say("fr-CA", text)).toBe("But");
  expect(say("de", text)).toBe("Goal");
});
