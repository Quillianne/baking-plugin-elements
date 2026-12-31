/** What just happened to a player, as small badges that come and go. */

import { animate, h, leave } from "./dom.ts";
import { t } from "./text.ts";

export type Badge = "goal" | "assist" | "save" | "demolition" | "demolished";

export const badgeNames: Record<Badge, { en: string; fr: string }> = {
  goal: t("Goal", "But"),
  assist: t("Assist", "Passe décisive"),
  save: t("Save", "Arrêt"),
  demolition: t("Demolished someone", "A démoli quelqu’un"),
  demolished: t("Was demolished", "S’est fait démolir"),
};

/** Where there is little room. "Passe" alone would be any pass. */
export const badgeWords = { ...badgeNames, assist: t("Assist", "P. déc.") };

const icons: Record<Badge, string> = {
  goal: `<circle cx="12" cy="12" r="9"/><path d="M12 8l3.8 2.8-1.4 4.4H9.6l-1.4-4.4zM12 8V3M15.8 10.8l4.8-1.6M14.4 15.2l2.9 4M9.6 15.2l-2.9 4M8.2 10.8L3.4 9.2"/>`,
  assist: `<circle cx="5.5" cy="17" r="2.5"/><path d="M7 11c2-4 6-6 12-5M15 2.5L19.5 6 16 10.5"/>`,
  save: `<path d="M12 3l7.5 2.8v5.4c0 4.6-3 7.8-7.5 9.8-4.5-2-7.5-5.2-7.5-9.8V5.8z"/><path d="M8.5 11.8l2.5 2.5 4.5-4.8"/>`,
  demolition: `<path d="M12 2l2.2 5.2L19 4.8l-1.8 5L22.5 12l-5.3 2.2 1.8 5-4.8-2.4L12 22l-2.2-5.2L5 19.2l1.8-5L1.5 12l5.3-2.2-1.8-5 4.8 2.4z"/>`,
  demolished: `<path d="M12 3a8 8 0 0 0-8 8c0 2.7 1.3 4.7 3.2 6V20.5h9.6V17c1.9-1.3 3.2-3.3 3.2-6a8 8 0 0 0-8-8zM10.5 20.5v-2.3M13.5 20.5v-2.3"/><circle cx="8.9" cy="11.8" r="1.3"/><circle cx="15.1" cy="11.8" r="1.3"/>`,
};

/** Sizes are in `--u`, that the element sets. */
export const BADGES = `
  .badges { flex: none; display: flex; align-items: center; gap: calc(8 * var(--u)); }
  .badge {
    flex: none; display: flex; align-items: center; height: calc(62 * var(--u));
    border-radius: 99px; background: var(--tone); color: #0b0f17;
  }
  .badge svg {
    flex: none; width: calc(62 * var(--u)); height: 100%; padding: calc(11 * var(--u));
    fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round;
  }
  .badge .word {
    max-width: calc(170 * var(--u)); padding-right: calc(20 * var(--u));
    font-size: calc(30 * var(--u)); font-weight: 800;
  }
  /* Only the last one has room for words. */
  .badge:not(:first-child) .word { display: none; }
  .badge.goal { --tone: #ffd23f; }
  .badge.assist { --tone: #5cd3ff; }
  .badge.save { --tone: #4be38f; }
  .badge.demolition { --tone: #ff7a45; }
  .badge.demolished { --tone: #aab4c3; }
`;

const MOST = 3;

/** The badges of one player, the last one first. */
export class Badges {
  readonly node = h("div", "badges");
  readonly #shown = new Map<Badge, { node: HTMLElement; timer?: ReturnType<typeof setTimeout> }>();

  get empty(): boolean {
    return this.#shown.size === 0;
  }

  /**
   * Shows a badge, for good without `seconds`. The game may announce the same
   * goal twice, as a goal and as a long one: a badge already there stays longer.
   */
  add(badge: Badge, word: string, seconds?: number, gone?: () => void): void {
    this.#remove(badge);
    const node = h("div", `badge ${badge}`);
    node.innerHTML = `<svg viewBox="0 0 24 24">${icons[badge]}</svg>`;
    if (word) node.append(h("span", "word cut", word));
    this.node.prepend(node);
    const entry: { node: HTMLElement; timer?: ReturnType<typeof setTimeout> } = { node };
    this.#shown.set(badge, entry);
    const [oldest] = this.#shown.keys();
    if (this.#shown.size > MOST && oldest) this.#remove(oldest);
    if (seconds === undefined) return;

    animate(node, [{ opacity: 0, transform: "scale(0.3)" }, { transform: "scale(1.15)" }, {}], 400);
    entry.timer = setTimeout(async () => {
      await leave(node, { opacity: 0, transform: "scale(0.6)" });
      // It may have been replaced in the meantime.
      if (this.#shown.get(badge) !== entry) return;
      this.#remove(badge);
      gone?.();
    }, seconds * 1000);
  }

  clear(): void {
    for (const badge of [...this.#shown.keys()]) this.#remove(badge);
  }

  #remove(badge: Badge): void {
    const entry = this.#shown.get(badge);
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.node.remove();
    this.#shown.delete(badge);
  }
}
