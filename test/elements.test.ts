// @vitest-environment happy-dom
import { readdirSync, readFileSync } from "node:fs";
import type { ElementContext, ElementDefinition, ElementEntry } from "@bakingcore/overlay-elements";
import type { GameEvent, GameState, Match } from "@bakingcore/sdk";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { themeNames, themeOf } from "../src/lib/themes.ts";
import { car, match } from "./example.ts";

const manifest = JSON.parse(readFileSync("baking.json", "utf8")) as {
  extends: { point: string; entry: ElementEntry }[];
};
const entries = manifest.extends
  .filter(({ point }) => point === "baking.overlay-editor@1/elements")
  .map(({ entry }) => entry);

/** Stands in for the overlay editor. */
async function place(id: string, changes: Record<string, unknown> = {}, preview = false) {
  const { default: element } = (await import(`../src/elements/${id}.ts`)) as {
    default: ElementDefinition;
  };
  const defaults = Object.fromEntries(
    Object.entries(element.props ?? {}).map(([name, setting]) => [name, setting.default]),
  );
  const root = document.createElement("div").attachShadow({ mode: "open" });
  const states: ((state: GameState) => void)[] = [];
  const events: ((event: GameEvent) => void)[] = [];
  const watched = new Map<string, (value: unknown) => void>();
  const stop = new AbortController();
  const context = {
    props: { ...defaults, ...changes },
    size: { width: 400, height: 100 },
    language: "en",
    preview,
    baseUrl: "/",
    signal: stop.signal,
    watch: (item: string, listener: (value: unknown) => void) => {
      watched.set(item, listener);
      // Some hosts answer at once.
      listener(null);
      return () => {};
    },
    game: {
      onState: (listener: (state: GameState) => void) => states.push(listener),
      onEvent: (listener: (event: GameEvent) => void) => events.push(listener),
    },
  } as unknown as ElementContext;
  const handle = await element.mount(root, context);
  const box = root.querySelector(".root") as HTMLElement;
  return {
    box,
    stop: () => stop.abort(),
    tell: (item: string, value: unknown) => watched.get(item)?.(value),
    show: (seen: Match | null) =>
      states.forEach((listener) => listener({ connection: "connected", match: seen })),
    happen: (event: Partial<GameEvent>) =>
      events.forEach((listener) =>
        listener({ at: 0, matchKey: "test", inReplay: false, ...event } as GameEvent),
      ),
    update: (next: Record<string, unknown>) =>
      handle?.update?.({ ...defaults, ...changes, ...next } as never),
    theme: () => root.querySelectorAll("style")[1]?.textContent,
    /** What can be read, without the parts that are hidden. */
    text: () => {
      const copy = box.cloneNode(true) as HTMLElement;
      for (const hidden of copy.querySelectorAll("[hidden]")) hidden.remove();
      return box.hidden ? "" : [...copy.querySelectorAll("*")]
        .filter((node) => node.childElementCount === 0 && node.textContent?.trim())
        .map((node) => node.textContent)
        .join(" ");
    },
  };
}

/** What a player receives: the cars of others are hidden. */
const asPlayer = () => {
  const seen = match({ perspective: "player", localPlayer: 1 });
  return {
    ...seen,
    players: seen.players.map((player) =>
      player.shortcut === 1 ? player : { ...player, car: { missing: "hidden" as const } },
    ),
  };
};

describe("baking.json", () => {
  test("lists every element, each with its icon", () => {
    const files = readdirSync("src/elements").map((file) => file.replace(/\.ts$/, ""));
    expect(entries.map(({ id }) => id).sort()).toEqual(files.sort());
    const icons = readdirSync("src/public/icons").map((file) => `icons/${file}`);
    expect(entries.map(({ icon }) => icon).sort()).toEqual(icons.sort());
    for (const { id, module } of entries) expect(module).toBe(`${id}.js`);
  });
});

test("both versions of the team boost share their settings", async () => {
  const [original, variant] = await Promise.all(
    ["team-boost", "team-boost-actions"].map(
      async (id) => ((await import(`../src/elements/${id}.ts`)) as { default: ElementDefinition }).default.props ?? {},
    ),
  );
  const own = Object.keys(variant ?? {}).filter((name) => !Object.hasOwn(original ?? {}, name));
  expect(own).toEqual(["actions", "seconds", "words", "gauge"]);
});

describe.each(entries.map(({ id }) => id))("%s", (id) => {
  test.skipIf(id === "title" || id === "waiting")("shows nothing in the menus", async () => {
    const element = await place(id);
    element.show(null);
    expect(element.text()).toBe("");
    element.show(match());
    element.show(null);
    expect(element.text()).toBe("");
  });

  test("copes with a match that has just begun", async () => {
    const element = await place(id);
    element.show(match({ teams: [], players: [], target: null }));
    element.update({});
    element.show(asPlayer());
    element.stop();
  });

  test("has every theme, and goes back to the first one", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const element = await place(id, {}, true);
    element.show(match());
    const text = element.text();
    for (const theme of themeNames.slice(1)) {
      element.update({ theme });
      expect(element.theme()).toContain(themeOf(theme).css.all);
      expect(element.text()).toBe(text);
    }
    element.update({ theme: "classic" });
    expect(element.theme()).toBe("");
  });
});

test("every theme is credited", () => {
  const credits = readFileSync("src/public/licenses/themes.txt", "utf8");
  for (const name of themeNames.slice(1)) expect(credits).toContain(`- ${themeOf(name).name.en}: `);
});

test("the scoreboard shows both teams and the time", async () => {
  const board = await place("scoreboard");
  board.show(match());
  expect(board.text()).toBe("Blue 2 3:24 Orange 1");
  board.update({ blueName: "Bakers", showClock: false });
  expect(board.text()).toBe("Bakers 2 Orange 1");
});

test("a team score can follow the player", async () => {
  const score = await place("team-score", { team: "theirs" });
  score.show(match({ localPlayer: 5 }));
  expect(score.text()).toBe("2");
});

test("the boost of others disappears when the game hides it", async () => {
  const boosts = await place("team-boost");
  boosts.show(match());
  expect(boosts.text()).toBe("Croissant 10 Brioche 20");
  boosts.show(asPlayer());
  expect(boosts.text()).toBe("Croissant 10");

  const orange = await place("team-boost", { team: "orange" });
  orange.show(asPlayer());
  expect(orange.text()).toBe("");

  const players = await place("players", { stats: ["goals"], header: false });
  players.show(asPlayer());
  expect(players.text()).toBe("Croissant 1 10 Brioche 1 Pretzel 1 Strudel 1");
});

test.each([
  ["team-boost", {}],
  ["team-boost-actions", {}],
  ["team-boost-actions", { gauge: "ring" }],
  ["boost-columns", {}],
  ["players", { stats: [], header: false }],
  ["player", { stats: [] }],
  ["pill", {}],
  ["boost", {}],
])("the boost of %s can do without its number", async (id, changes) => {
  const element = await place(id, changes);
  element.show(match());
  expect(element.text()).toMatch(/\b10\b/);
  element.update({ showValue: false });
  element.show(match());
  expect(element.text()).not.toMatch(/\b10\b/);
  expect(element.box.hidden).toBe(false);
});

test("a banner says what the user wrote, in the colour of the team that leads", async () => {
  const banner = await place("title", { text: "Finals", team: "leading" });
  expect(banner.text()).toBe("Finals");
  expect(banner.box.classList).not.toContain("team");
  banner.show(match());
  expect(banner.box.style.getPropertyValue("--team")).toBe("var(--blue)");
  banner.show(match({ winner: 1 }));
  expect(banner.box.style.getPropertyValue("--team")).toBe("var(--orange)");
  banner.update({ text: " " });
  expect(banner.text()).toBe("");
});

test("the gauge follows the camera", async () => {
  const gauge = await place("boost");
  gauge.show(match());
  expect(gauge.text()).toBe("10");
  expect(gauge.box.classList).toContain("low");
  gauge.show(match({ target: { shortcut: 6, name: "Strudel", team: 1 } }));
  expect(gauge.text()).toBe("60");
  gauge.show(match({ target: null }));
  expect(gauge.text()).toBe("");
});

test("the player on camera has the chosen numbers", async () => {
  const card = await place("player", { stats: ["saves", "score"] });
  card.show(match());
  expect(card.text()).toBe("Croissant 10 3 Saves 120 Score");
});

describe("over time", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const scorer = { shortcut: 1, name: "Croissant", team: 0 };
  const goal = (changes = {}): Partial<GameEvent> => ({
    type: "goalScored",
    data: {
      scorer,
      assister: { shortcut: 2, name: "Brioche", team: 0 },
      lastTouch: scorer,
      speed: 100,
      roundSeconds: 10,
      location: { x: 0, y: 0, z: 0 },
      ...changes,
    },
  });

  test("a goal appears, then leaves", async () => {
    const banner = await place("goal");
    banner.show(match());
    banner.happen(goal());
    expect(banner.text()).toBe("Goal! Croissant Assist by Brioche 100 km/h");
    // A second goal starts the count again.
    await vi.advanceTimersByTimeAsync(4000);
    banner.happen(goal({ assister: null, speed: 0 }));
    await vi.advanceTimersByTimeAsync(4000);
    expect(banner.text()).toBe("Goal! Croissant");
    await vi.advanceTimersByTimeAsync(2000);
    expect(banner.text()).toBe("");
  });

  test("a goal without a scorer is still announced", async () => {
    const banner = await place("goal");
    banner.happen(goal({ scorer: null, assister: null }));
    expect(banner.text()).toBe("Goal! 100 km/h");
  });

  test("a goal seen again is not a new one", async () => {
    const banner = await place("goal");
    banner.happen({ ...goal(), type: "goalReplayed" } as Partial<GameEvent>);
    banner.happen({ ...goal(), inReplay: true });
    expect(banner.text()).toBe("");
  });

  test("the editor always has a goal to show", async () => {
    const banner = await place("goal", {}, true);
    expect(banner.text()).toContain("Comet");
    banner.happen(goal());
    expect(banner.text()).toContain("Croissant");
    await vi.advanceTimersByTimeAsync(6000);
    expect(banner.text()).toContain("Comet");
  });

  const stat = (name: string, other: object | null = null) =>
    ({ type: "statEarned", data: { stat: name, label: name, player: scorer, other } }) as Partial<GameEvent>;

  test("actions follow each other", async () => {
    const feed = await place("feed", { lines: 2 });
    feed.happen(stat("Shot"));
    expect(feed.text()).toBe("");
    feed.happen(stat("Demolish", { shortcut: 5, name: "Pretzel", team: 1 }));
    expect(feed.text()).toBe("Croissant Demolition Pretzel");
    feed.happen(stat("EpicSave"));
    await vi.advanceTimersByTimeAsync(3000);
    feed.happen(stat("Goal"));
    expect(feed.text()).toBe("Croissant Save Croissant Goal");
    await vi.advanceTimersByTimeAsync(3500);
    expect(feed.text()).toBe("Croissant Goal");
    feed.happen({ type: "matchLeft", data: { reason: "left" } } as Partial<GameEvent>);
    expect(feed.text()).toBe("");
  });

  test("the team boost shows what each player just did", async () => {
    const boosts = await place("team-boost-actions", { gauge: "ring" });
    boosts.show(match());
    expect(boosts.text()).toBe("10 Croissant 20 Brioche");
    boosts.happen(stat("Shot"));
    boosts.happen(stat("Save"));
    await vi.advanceTimersByTimeAsync(3000);
    boosts.happen(stat("Goal"));
    // The same goal, said in another way.
    boosts.happen(stat("LongGoal"));
    expect(boosts.text()).toBe("10 Croissant Goal Save 20 Brioche");
    await vi.advanceTimersByTimeAsync(2500);
    expect(boosts.text()).toBe("10 Croissant Goal 20 Brioche");
    boosts.show(match({ players: match().players.reverse() }));
    expect(boosts.text()).toBe("10 Croissant Goal 20 Brioche");
    boosts.happen({ ...stat("Save"), inReplay: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(boosts.text()).toBe("10 Croissant 20 Brioche");
  });

  test("actions come beside the same lines as without them", async () => {
    const [plain, boosts] = [await place("team-boost"), await place("team-boost-actions")];
    for (const element of [plain, boosts]) element.show(match());
    const lines = (box: HTMLElement) => box.querySelector(".panel")?.outerHTML;
    expect(lines(boosts.box)).toBe(lines(plain.box));
    boosts.happen(stat("Save"));
    const badges = () => [...boosts.box.querySelectorAll(".beside .badges")].map((node) => node.textContent);
    expect(badges()).toEqual(["Save", ""]);
    boosts.show(match({ players: match().players.reverse() }));
    expect(badges()).toEqual(["Save", ""]);

    // From one shape to the other, without losing what happened.
    boosts.update({ gauge: "ring" });
    expect(boosts.text()).toBe("10 Croissant Save 20 Brioche");
    boosts.update({});
    expect(badges()).toEqual(["Save", ""]);
  });

  test("a demolition shows on both players", async () => {
    const boosts = await place("team-boost-actions", { team: "both", gauge: "ring" });
    boosts.show(match());
    boosts.happen(stat("Demolish", { shortcut: 5, name: "Pretzel", team: 1 }));
    expect(boosts.text()).toBe("10 Croissant Pretzel 20 Brioche 50 Pretzel Croissant 60 Strudel");
    boosts.happen({ type: "matchLeft", data: { reason: "left" } } as Partial<GameEvent>);
    expect(boosts.text()).toBe("10 Croissant 20 Brioche 50 Pretzel 60 Strudel");
  });

  test("actions show even when the boost is hidden", async () => {
    const boosts = await place("team-boost-actions", { team: "orange", gauge: "ring" });
    boosts.show(asPlayer());
    expect(boosts.text()).toBe("Pretzel Strudel");
    boosts.happen(stat("Demolish", { shortcut: 5, name: "Pretzel", team: 1 }));
    expect(boosts.text()).toBe("Pretzel Croissant Strudel");
  });

  test("the editor has actions to show until there are real ones", async () => {
    const boosts = await place("team-boost-actions", { gauge: "ring" }, true);
    boosts.show(match());
    expect(boosts.text()).toBe("10 Croissant 20 Brioche");
    boosts.show(match({ phase: "goal" }));
    expect(boosts.text()).toBe("10 Croissant Goal 20 Brioche Ember Save");
    boosts.happen(stat("Assist"));
    expect(boosts.text()).toBe("10 Croissant Assist 20 Brioche");
    await vi.advanceTimersByTimeAsync(6000);
    boosts.show(match({ phase: "goal" }));
    expect(boosts.text()).toBe("10 Croissant Goal 20 Brioche Ember Save");
  });

  test("a goal crosses the screen, then its replay", async () => {
    // Browsers refuse steps that are not in order.
    const animate = vi.spyOn(Element.prototype, "animate");
    const screen = await place("transition", { seconds: 2 });
    const scorer = { shortcut: 5, name: "Pretzel", team: 1 };
    screen.show(match());
    expect(screen.text()).toBe("");
    const goal = { scorer, assister: null, lastTouch: null, speed: 90, roundSeconds: 3, location: { x: 0, y: 0, z: 0 } };
    screen.happen({ type: "goalScored", data: goal });
    expect(screen.text()).toBe("Goal! Pretzel 90 km/h");
    await vi.advanceTimersByTimeAsync(2000);
    expect(screen.text()).toBe("");
    screen.happen({ type: "goalReplayStarted" });
    expect(screen.text()).toBe("Replay");
    await vi.advanceTimersByTimeAsync(2000);
    screen.happen({ type: "goalScored", inReplay: true, data: goal });
    expect(screen.text()).toBe("");
    screen.happen({ type: "goalReplayEnded" });
    await vi.advanceTimersByTimeAsync(2000);
    expect(animate.mock.calls.length).toBeGreaterThanOrEqual(12);
    for (const [frames] of animate.mock.calls) {
      const offsets = (frames as Keyframe[]).map(({ offset }) => offset as number);
      expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    }
    screen.update({ on: ["goal"] });
    screen.happen({ type: "goalReplayStarted" });
    expect(screen.text()).toBe("");
  });

  test("the scorer can come back during the replay", async () => {
    const banner = await place("goal", { at: "replay" });
    banner.show(match());
    const scorer = { shortcut: 5, name: "Pretzel", team: 1 };
    banner.happen({
      type: "goalScored",
      data: { scorer, assister: null, lastTouch: null, speed: 90, roundSeconds: 3, location: { x: 0, y: 0, z: 0 } },
    });
    expect(banner.text()).toBe("");
    banner.show(match({ phase: "goalReplay" }));
    expect(banner.text()).toContain("Pretzel");
    banner.show(match({ phase: "countdown" }));
    expect(banner.text()).toBe("");
  });
});

describe("the end of the match", () => {
  const ended = match({ phase: "ended", winner: 0 });

  test("shows all players, even once they have left", async () => {
    const screen = await place("summary");
    screen.show(ended);
    const text = screen.text();
    for (const { name } of ended.players) expect(text).toContain(name);
    expect(text).toMatch(/^Blue win/);
    expect(screen.box.querySelector(".best")?.textContent).toContain("Brioche");
    screen.show({ ...ended, phase: "podium", players: [] });
    expect(screen.text()).toBe(text);
  });

  test("compares the teams on one bar", async () => {
    const screen = await place("summary");
    const saves = (blue: number, orange: number) => {
      const players = ended.players.map((player, index) => ({
        ...player,
        stats: { ...player.stats, saves: index === 0 ? blue : index === 2 ? orange : 0 },
      }));
      screen.show({ ...ended, players });
      const bar = screen.box.querySelectorAll(".bar")[1];
      return [...(bar?.querySelectorAll<HTMLElement>(".fill") ?? [])].map(({ style }) => style.width);
    };
    expect(saves(3, 1)).toEqual(["75%", "25%"]);
    expect(saves(0, 2)).toEqual(["0%", "100%"]);
    expect(saves(0, 0)).toEqual(["50%", "50%"]);
  });

  test("tells a player their own result", async () => {
    const screen = await place("summary", { who: "mine", stats: ["score", "saves"] });
    screen.show({ ...ended, localPlayer: 5 });
    expect(screen.text()).toBe("Defeat Blue 2 Orange 1 200 Score 3 Saves");
    screen.show({ ...ended, localPlayer: 1 });
    expect(screen.text()).toContain("Victory");
  });
});

describe("with other plugins", () => {
  const FIGURES = "baking.replays@1/figures";
  const SERIES = "baking.tournament@1/series";
  const SCREEN = "baking.scenes@1/screen";

  const figures = (changes: object = {}) => ({
    key: "test",
    players: [
      { shortcut: 1, boost: 480, speed: 60 },
      { shortcut: 5, boost: null, speed: null },
    ],
    teams: [
      { boost: 900, speed: 61, possession: 0.6 },
      { boost: 600, speed: 57, possession: 0.4 },
    ],
    ...changes,
  });
  const series = (changes: object = {}) => ({
    event: "Oven Cup",
    stage: "Final",
    firstTo: 2,
    status: "playing",
    winner: null,
    // The first team plays in orange.
    teams: [
      { name: "Bakers", logo: null, wins: 1, side: 1 },
      { name: "Millers", logo: null, wins: 0, side: 0 },
    ],
    matches: [],
    next: "",
    betweenMatches: "countdown",
    ...changes,
  });

  test("a comparison comes in its turn, once both teams are known", async () => {
    vi.useFakeTimers();
    const versus = await place("versus", { measures: ["possession"], every: 20, seconds: 5 });
    // From the start of a round to the middle of its last seconds.
    const round = async (known: object) => {
      versus.tell(FIGURES, known);
      versus.show(match());
      await vi.advanceTimersByTimeAsync(10);
      expect(versus.text()).toBe("");
      await vi.advanceTimersByTimeAsync(17_000);
      versus.show(match());
      const text = versus.text();
      await vi.advanceTimersByTimeAsync(2990);
      versus.show(match());
      await vi.advanceTimersByTimeAsync(1000);
      return text;
    };
    expect(await round(figures())).toContain("60%");
    expect(await round(figures({ key: "another match" }))).toBe("");
    expect(await round(figures({ teams: [{ possession: 0.6 }, { possession: null }] }))).toBe("");
    vi.useRealTimers();
  });

  test("the end of the match gains the boost of each player", async () => {
    const screen = await place("summary", { stats: ["score", "boost"], compared: ["boost"] });
    const ended = match({ phase: "ended", winner: 0 });
    screen.show(ended);
    expect(screen.text()).not.toContain("Boost");
    screen.tell(FIGURES, figures());
    screen.show(ended);
    expect(screen.text()).toContain("480");
    expect(screen.text()).toContain("900");
  });

  test("the series shows only for its own matches", async () => {
    const marks = await place("series");
    const shown = () => !marks.box.hidden;
    marks.show(match());
    expect(shown()).toBe(false);
    marks.tell(SERIES, series());
    marks.show(match());
    expect(shown()).toBe(true);
    marks.tell(SERIES, series({ status: "waiting" }));
    marks.show(match());
    expect(shown()).toBe(false);
    marks.tell(SERIES, series({ status: "over", winner: 0 }));
    marks.show(match({ phase: "ended", winner: 1 }));
    expect(shown()).toBe(true);
    marks.show(match());
    expect(shown()).toBe(false);
  });

  test("teams keep their names when they change sides", async () => {
    const board = await place("scoreboard");
    board.tell(SERIES, series());
    board.show(match());
    expect(board.text()).toBe("Millers 2 3:24 Bakers 1");
    board.tell(SERIES, null);
    board.show(match());
    expect(board.text()).toBe("Blue 2 3:24 Orange 1");
  });

  describe("the waiting screen", () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    test("works by itself", async () => {
      const screen = await place("waiting", { title: "Croissant TV" });
      expect(screen.text()).toBe("Croissant TV Back soon");
      screen.tell(SCREEN, { mode: "waiting", asked: null, until: Date.now() + 65_000 });
      expect(screen.text()).toBe("Croissant TV Back in 1:05");
      await vi.advanceTimersByTimeAsync(5000);
      expect(screen.text()).toBe("Croissant TV Back in 1:00");
      await vi.advanceTimersByTimeAsync(60_000);
      expect(screen.text()).toBe("Croissant TV Back soon");
    });

    test("tells the series, each team on its side", async () => {
      const screen = await place("waiting");
      screen.tell(SERIES, series({ status: "waiting", next: "Next ones" }));
      expect(screen.text()).toBe("Oven Cup Final, first to 2 Millers 0 - 1 Bakers Back soon Next Next ones");
      const numbers = { goals: 1, shots: 4, saves: 2, assists: 0, demos: 0, boostUsed: null, possession: null };
      screen.tell(
        SERIES,
        series({
          betweenMatches: "numbers",
          matches: [{ number: 1, score: [3, 1], numbers: { teams: [{ ...numbers, shots: 7 }, numbers] } }],
        }),
      );
      expect(screen.text()).toContain("Match 1: 1 - 3 4 Shots 7");
      // Unknown for this match.
      expect(screen.text()).not.toContain("Boost");
      screen.update({ series: false });
      expect(screen.text()).toBe("Back soon");
    });
  });

  test("the pill opens for a goal and its replay, then closes", async () => {
    const pill = await place("pill");
    const state = () => pill.box.querySelector<HTMLElement>(".pill")?.dataset.state;
    pill.show(match({ phase: "goal" }));
    // Nobody saw the goal.
    expect(state()).toBe("play");
    const scorer = { shortcut: 5, name: "Pretzel", team: 1 };
    pill.happen({
      type: "goalScored",
      data: { scorer, assister: null, lastTouch: null, speed: 90, roundSeconds: 3, location: { x: 0, y: 0, z: 0 } },
    });
    pill.show(match({ phase: "goal" }));
    expect(state()).toBe("goal");
    expect(pill.text()).toContain("Pretzel 90 km/h, 2-1");
    pill.show(match({ phase: "goalReplay" }));
    expect(state()).toBe("replay");
    pill.show(match({ phase: "countdown" }));
    expect(state()).toBe("play");
    pill.show(match({ phase: "ended", winner: 0 }));
    expect(pill.text()).toBe("");
  });

  test("a demolished player is said to come back", async () => {
    vi.useFakeTimers();
    const players = match().players.map((player) =>
      player.shortcut === 1 ? { ...player, car: { value: car({ demolished: true }) } } : player,
    );
    const columns = await place("boost-columns");
    columns.show(match({ players }));
    expect(columns.text()).toContain("3");
    await vi.advanceTimersByTimeAsync(2000);
    columns.show(match({ players }));
    expect(columns.text()).toContain("1");
    vi.useRealTimers();
  });
});
