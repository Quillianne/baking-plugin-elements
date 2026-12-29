import { choice, defineElement, text } from "@bakingcore/overlay-elements";
import type { Match } from "@bakingcore/sdk";
import { fit, h, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { sideOf, teamOf, type Side } from "../lib/match.ts";
import { t } from "../lib/text.ts";

const CSS = `
  .panel { --u: min(1cqh, 0.4cqw); height: 100%; display: flex; align-items: center; padding: 0 calc(24 * var(--u)); }
  .team .panel { background: var(--team); color: var(--on-team); }
  .cut { flex: 1; text-align: center; font-size: calc(54 * var(--u) * var(--fit, 1)); font-weight: 800; }
`;

/** The team that won or, until then, the one that leads. */
function leading(match: Match | null): Side | undefined {
  if (!match) return undefined;
  if (match.winner !== null) return sideOf(match.winner);
  const [blue, orange] = [teamOf(match, "blue")?.score ?? 0, teamOf(match, "orange")?.score ?? 0];
  return blue === orange ? undefined : blue > orange ? "blue" : "orange";
}

/** The only element that does not need a match: it says what the user wrote. */
export default defineElement({
  props: {
    text: text("Replay", { label: t("Text", "Texte") }),
    team: choice(
      "none",
      {
        none: t("None", "Aucune"),
        blue: t("Blue", "Bleue"),
        orange: t("Orange", "Orange"),
        leading: t("The one that leads or won", "Celle qui mène ou a gagné"),
      },
      { label: t("Colour of a team", "Couleur d’une équipe") },
    ),
    ...look,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "title", CSS);
    const line = h("div", "cut");
    box.append(h("div", "panel", line));

    return live(
      ctx,
      (match, props) => {
        const side = props.team === "leading" ? leading(match) : props.team;
        const own = side === "blue" || side === "orange" ? side : undefined;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        applySide(box, own);
        box.classList.toggle("team", own !== undefined);
        write(line, props.text);
        box.hidden = props.text.trim() === "";
        if (!box.hidden) fit(line, 0.3);
      },
      { maxRate: 2 },
    );
  },
});
