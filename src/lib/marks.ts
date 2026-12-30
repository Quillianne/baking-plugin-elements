/** A mark for each win that the series can need: blue from the left, orange from the right. */

import { h } from "./dom.ts";
import { applySide } from "./look.ts";
import { places, type Series } from "./others.ts";

export const MARKS = `
  .marks { display: flex; align-items: center; justify-content: center; gap: calc(0.9 * var(--u)); }
  .marks i { flex: 0 1 calc(4.3 * var(--u)); height: calc(1.1 * var(--u)); background: color-mix(in srgb, var(--text) 22%, transparent); }
  .marks .won { background: var(--team); }
`;

export function createMarks() {
  const node = h("div", "marks");
  let drawn = "";
  return {
    node,
    paint(series: Series | undefined): void {
      node.hidden = !series;
      if (!series) return;
      const { blue, orange } = places(series);
      const wins = [series.teams[blue]?.wins ?? 0, series.teams[orange]?.wins ?? 0] as const;
      const count = 2 * series.firstTo - 1;
      const next = [...wins, count].join();
      if (next === drawn) return;
      drawn = next;
      node.replaceChildren(
        ...Array.from({ length: count }, (_, index) => {
          const side = index < wins[0] ? "blue" : index >= count - wins[1] ? "orange" : undefined;
          const mark = h("i", side ? "won" : "");
          if (side) applySide(mark, side);
          return mark;
        }),
      );
    },
  };
}
