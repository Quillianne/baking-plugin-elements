// @vitest-environment happy-dom
import { existsSync, readFileSync, readdirSync } from "node:fs";
import type { ElementDefinition, Setting } from "@bakingcore/overlay-elements";
import { describe, expect, test } from "vitest";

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
  layers: { id: string }[];
  items: Item[];
}

const manifest = JSON.parse(readFileSync("baking.json", "utf8")) as {
  extends: { point: string; entry: { id: string; scene: string; picture: string } }[];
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
    case "text":
      // One per language, or the same for all.
      return typeof value === "string" || typeof (value as { fr?: unknown }).fr === "string";
    default:
      return false;
  }
}

test("every file is offered", () => {
  const files = templates.flatMap(({ scene, picture }) => [scene, picture]);
  expect(readdirSync("src/public/templates").map((name) => `templates/${name}`).sort()).toEqual(files.sort());
  for (const file of files) expect(existsSync(`src/public/${file}`)).toBe(true);
});

describe.each(templates)("$id", ({ scene: file }) => {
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
    for (const item of scene.items) {
      expect(item.plugin).toBe("baking.elements");
      expect(layers).toContain(item.layer);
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

  test("wears one theme", () => {
    expect(new Set(scene.items.map(({ props }) => props.theme)).size).toBe(1);
  });
});
