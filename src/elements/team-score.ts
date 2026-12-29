import { choice, defineElement, toggle } from "@bakingcore/overlay-elements";
import { bump, h, setVar, write } from "../lib/dom.ts";
import { teamChoices } from "../lib/labels.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { resolveSide, teamOf } from "../lib/match.ts";
import { t } from "../lib/text.ts";

const CSS = `
  .panel { height: 100%; display: grid; place-items: center; color: var(--front); background: var(--back); }
  span { font-size: min(76cqh, 60cqw); font-weight: 800; }
`;

const { textColor, background, ...shared } = look;
const own = { when: { teamBackground: false } };

export default defineElement({
  props: {
    team: choice("blue", teamChoices, { label: t("Team", "Équipe") }),
    teamBackground: toggle(true, {
      label: t("Background in the team's colour", "Fond de la couleur de l’équipe"),
      group: look.font.group,
    }),
    textColor: { ...textColor, ...own },
    background: { ...background, ...own },
    ...shared,
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "team-score", CSS);
    const score = h("span");
    box.append(h("div", "panel", score));
    let shown: string | undefined;

    return live(
      ctx,
      (match, props) => {
        box.hidden = !match;
        if (!match) return;
        const side = resolveSide(match, props.team);
        applyLook(box, props);
        applyTeamColors(box, props, match);
        applySide(box, side);
        setVar(box, "--back", props.teamBackground ? "var(--team)" : "var(--background)");
        setVar(box, "--front", props.teamBackground ? "var(--on-team)" : "var(--text)");

        const goals = String(teamOf(match, side)?.score ?? 0);
        const key = `${match.key} ${side}`;
        if (shown === key && score.textContent !== goals && goals !== "0") bump(score);
        write(score, goals);
        shown = key;
      },
      { maxRate: 10 },
    );
  },
});
