import type { ElementContext, ElementHandle, Settings, Values } from "@bakingcore/overlay-elements";
import type { Match } from "@bakingcore/sdk";

/**
 * Draws again at each change of the match or of the settings. `paint` receives
 * `null` in the menus, and until the first state.
 */
export function live<S extends Settings>(
  ctx: ElementContext<S>,
  paint: (match: Match | null, props: Values<S>) => void,
  options: { maxRate: number },
): ElementHandle<S> {
  let match: Match | null = null;
  let { props } = ctx;
  paint(match, props);
  ctx.game.onState((state) => {
    match = state.match;
    paint(match, props);
  }, options);
  return {
    update(next) {
      props = next;
      paint(match, props);
    },
  };
}
