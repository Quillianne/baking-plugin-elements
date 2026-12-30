// @vitest-environment happy-dom
import { existsSync, readFileSync, readdirSync } from "node:fs";
import type { ElementDefinition, Setting } from "@bakingcore/overlay-elements";
import { describe, expect, test } from "vitest";
import { themeNames, themeOf } from "../src/lib/themes.ts";

interface Saved {
  version: number;
  props: Record<string, unknown>;
}
interface Item extends Saved {
  id: string;
  plugin: string;
  element: string;
  variant?: string;
  variants?: Record<string, Saved>;
  layer: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
interface Scene {
  width: number;
  height: number;
  layers: { id: string; during: string[]; viewer?: string }[];
  items: Item[];
}

interface Template {
  id: string;
  scene: string;
  picture: string;
  looks?: { title: unknown; picture: string; props: Record<string, unknown> }[];
}

/** Themes with an overlay of their own, laid out for them. */
const own = new Set(["poster", "pill"]);

/** The pictures that users choose are shown by the editor itself. */
const EDITOR = "baking.overlay-editor";

const manifest = JSON.parse(readFileSync("baking.json", "utf8")) as {
  extends: { point: string; entry: Template }[];
};
const templates = manifest.extends
  .filter(({ point }) => point === "baking.overlay-editor@1/templates")
  .map(({ entry }) => entry);

function accepts(setting: Setting | undefined, value: unknown): boolean {
  switch (setting?.type) {
    case "toggle":
      return typeof value === "boolean";
    case "choice":
      return setting.options.some((option) => option.value === value);
    case "choices":
      return (value as unknown[]).every((one) => setting.options.some((o) => o.value === one));
    case "number":
      return typeof value === "number" && value >= (setting.min ?? value) && value <= (setting.max ?? value);
    case "color":
      return /^#[0-9a-f]{6}$/i.test(String(value));
    case "text":
      // One per language, or the same for all.
      return typeof value === "string" || typeof (value as { fr?: unknown }).fr === "string";
    default:
      return false;
  }
}

test("every file is offered", () => {
  const files = templates.flatMap(({ scene, picture, looks = [] }) => [
    ...new Set([scene, picture, ...looks.map((look) => look.picture)]),
  ]);
  expect(readdirSync("src/public/templates").map((name) => `templates/${name}`).sort()).toEqual(files.sort());
  for (const file of files) expect(existsSync(`src/public/${file}`)).toBe(true);
});

describe.each(templates)("$id", ({ scene: file, looks }) => {
  const { scene } = JSON.parse(readFileSync(`src/public/${file}`, "utf8")) as { scene: Scene };

  test("stays inside the picture", () => {
    for (const { x, y, width, height } of scene.items) {
      expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(scene.width);
      expect(y + height).toBeLessThanOrEqual(scene.height);
    }
  });

  test("only uses what the elements know", async () => {
    const layers = scene.layers.map(({ id }) => id);
    expect(new Set(scene.items.map(({ id }) => id)).size).toBe(scene.items.length);
    // What the editor accepts.
    for (const { id } of [...scene.layers, ...scene.items]) expect(id).toMatch(/^[a-z0-9]{1,32}$/);
    for (const item of scene.items) {
      expect(layers).toContain(item.layer);
      if (item.plugin === EDITOR) continue;
      expect(item.plugin).toBe("baking.elements");
      const saved: [string, Saved][] = [
        [`${item.plugin}/${item.element}`, item],
        ...Object.entries(item.variants ?? {}),
      ];
      if (item.variant) expect(Object.keys(item.variants ?? {})).toContain(item.variant);
      for (const [key, { version, props }] of saved) {
        const { default: element } = (await import(`../src/elements/${key.split("/")[1]}.ts`)) as {
          default: ElementDefinition;
        };
        expect(version).toBe(element.version ?? 1);
        for (const [name, value] of Object.entries(props)) {
          expect(accepts(element.props?.[name], value), `${item.id}: ${name}`).toBe(true);
        }
      }
    }
  });

  test.skipIf(!looks)("can wear every theme", () => {
    expect(looks?.map(({ title, props }) => ({ title, props }))).toEqual(
      themeNames.filter((name) => !own.has(name)).map((theme) => ({ title: themeOf(theme).name, props: { theme } })),
    );
    // A look only replaces settings that are written in the file.
    for (const { plugin, props, variants = {} } of scene.items) {
      if (plugin === EDITOR) continue;
      for (const saved of [props, ...Object.values(variants).map((one) => one.props)]) {
        expect(themeNames).toContain(saved.theme);
      }
    }
  });

  test.each(["spectator", "player"])("has something for a %s at every moment", (viewer) => {
    for (const moment of ["countdown", "playing", "goal", "replay", "ended", "freeplay", "waiting", "paused"]) {
      const seen = scene.layers.filter(
        (layer) => layer.during.includes(moment) && (layer.viewer ?? viewer) === viewer,
      );
      expect(scene.items.some(({ layer }) => seen.some(({ id }) => id === layer)), moment).toBe(true);
    }
  });
});
