import { color, defineElement } from "@bakingcore/overlay-elements";
import { h, setVar, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, createRoot, look } from "../lib/look.ts";
import { formatClock } from "../lib/match.ts";
import { t } from "../lib/text.ts";

const CSS = `
  .panel { height: 100%; display: grid; place-items: center; color: var(--front); }
  span { font-size: min(68cqh, 28cqw); font-weight: 800; }
`;

export default defineElement({
  props: {
    ...look,
    overtimeColor: color("#ffd166", {
      label: t("Text colour in overtime", "Couleur du texte en prolongation"),
      group: look.font.group,
    }),
  },

  mount(root, ctx) {
    const box = createRoot(root, "clock", CSS);
    const time = h("span");
    box.append(h("div", "panel", time));

    return live(
      ctx,
      (match, props) => {
        box.hidden = !match;
        if (!match) return;
        applyLook(box, props);
        setVar(box, "--front", match.clock.overtime ? props.overtimeColor : props.textColor);
        write(time, formatClock(match.clock));
      },
      { maxRate: 10 },
    );
  },
});
