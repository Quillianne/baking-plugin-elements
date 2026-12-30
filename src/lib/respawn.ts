import type { Player } from "@bakingcore/sdk";

/** How long the game keeps a demolished car away, in seconds. */
const AWAY = 3;

/** The game says that a car is demolished, but not when it comes back. */
export class Respawns {
  readonly #since = new Map<number, number>();

  /** Seconds left before the car comes back, or `undefined` if it is there. */
  left({ shortcut, car }: Player): number | undefined {
    if (!("value" in car) || !car.value.demolished) {
      this.#since.delete(shortcut);
      return undefined;
    }
    const since = this.#since.get(shortcut) ?? Date.now();
    this.#since.set(shortcut, since);
    return Math.max(1, Math.ceil(AWAY - (Date.now() - since) / 1000));
  }
}
