import { choice, color, defineElement, number, toggle } from "@bakingcore/overlay-elements";
import type { Player } from "@bakingcore/sdk";
import { h, setVar, write } from "../lib/dom.ts";
import { live } from "../lib/live.ts";
import { applyLook, applySide, applyTeamColors, createRoot, look, teamColors } from "../lib/look.ts";
import { boostOf, followed, formatSpeed, sideOf } from "../lib/match.ts";
import { t } from "../lib/text.ts";

const CSS = `
  .root { --accent: var(--full); display: grid; place-items: center; }
  .root.low { --accent: var(--low); }
  .value { font-weight: 800; }

  .ring .dial { position: relative; width: min(100cqw, 100cqh); aspect-ratio: 1; }
  .ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  circle { fill: none; stroke-linecap: round; transform: rotate(135deg); transform-origin: center; }
  .disc { fill: var(--background); }
  .track, .level { stroke-width: 9; stroke-dasharray: 75 100; }
  .track { stroke: color-mix(in srgb, var(--text) 18%, transparent); }
  .level { stroke: var(--accent); transition: stroke-dasharray 0.1s linear, stroke 0.3s; }
  .ring .value { position: absolute; inset: 0; display: grid; place-items: center; font-size: min(36cqw, 36cqh); }

  .speed { position: absolute; left: 0; right: 0; bottom: 14%; text-align: center; font-size: min(9.5cqw, 9.5cqh); white-space: nowrap; }

  .bar .dial { width: 100%; height: 100%; display: flex; align-items: center; gap: min(20cqh, 4cqw); padding: 0 min(24cqh, 5cqw); }
  .bar .value { min-width: 1.9em; text-align: right; font-size: min(62cqh, 13cqw); }
  .rail { flex: 1; height: 36%; border-radius: 99px; overflow: hidden; background: color-mix(in srgb, var(--text) 18%, transparent); }
  .fill { width: 100%; height: 100%; border-radius: 99px; background: var(--accent); transition: transform 0.1s linear, background 0.3s; }
`;

const { radius, ...shared } = look;

export default defineElement({
  props: {
    shape: choice(
      "ring",
      { ring: t("Ring", "Cercle"), bar: t("Bar", "Barre") },
      { label: t("Shape", "Forme") },
    ),
    showValue: toggle(true, { label: t("Show the boost as a number", "Afficher le boost en chiffres") }),
    speed: toggle(false, {
      label: t("Show the speed", "Afficher la vitesse"),
      when: { shape: "ring" },
    }),
    unit: choice(
      "kmh",
      { kmh: "km/h", mph: "mph" },
      { label: t("Unit", "Unité"), when: { shape: "ring", speed: true } },
    ),
    teamColor: toggle(false, {
      label: t("Use the team's colour", "Utiliser la couleur de l’équipe"),
    }),
    color: color("#ffb020", { label: t("Colour", "Couleur"), when: { teamColor: false } }),
    low: number(20, {
      label: t("Low boost below", "Boost faible en dessous de"),
      help: t("0 to keep the same colour.", "0 pour garder la même couleur."),
      min: 0,
      max: 100,
    }),
    lowColor: color("#ff4d4d", { label: t("Colour when low", "Couleur si faible") }),
    ...shared,
    radius: { ...radius, when: { shape: "bar" } },
    ...teamColors,
  },

  mount(root, ctx) {
    const box = createRoot(root, "boost", CSS);
    const value = h("div", "value");
    const speed = h("div", "speed");
    const fill = h("div", "fill");
    const rail = h("div", "rail", fill);
    const dial = h("div", "dial");
    // The circle is 100 long, so that lengths are percentages.
    dial.innerHTML = `
      <svg viewBox="0 0 100 100">
        <circle class="disc" cx="50" cy="50" r="49" />
        <circle class="track" cx="50" cy="50" r="41" pathLength="100" />
        <circle class="level" cx="50" cy="50" r="41" pathLength="100" />
      </svg>`;
    const ring = dial.querySelector("svg") as SVGElement;
    const level = dial.querySelector(".level") as SVGElement;
    dial.append(rail, value, speed);
    box.append(dial);

    return live(
      ctx,
      (match, props) => {
        const player = match ? followed(match) : undefined;
        const boost = player && boostOf(player.car);
        // Nobody on camera, or a car that the game hides.
        box.hidden = boost === undefined;
        if (boost === undefined) return;
        applyLook(box, props);
        applyTeamColors(box, props, match);
        applySide(box, sideOf(player?.team));
        setVar(box, "--full", props.teamColor ? "var(--team)" : props.color);
        setVar(box, "--low", props.lowColor);
        box.className = `root ${props.shape}${boost < props.low ? " low" : ""}`;
        dial.className = props.shape === "bar" ? "dial panel" : "dial";
        ring.style.display = props.shape === "ring" ? "" : "none";
        rail.hidden = props.shape === "ring";
        value.hidden = !props.showValue;
        write(value, boost);
        const { car } = player as Player;
        speed.hidden = !props.speed || props.shape !== "ring" || !("value" in car);
        if ("value" in car) write(speed, formatSpeed(car.value.speed, props.unit));
        setVar(fill, "transform", `translateX(${boost - 100}%)`);
        // A round end shows even when the length is zero.
        setVar(level, "visibility", boost === 0 ? "hidden" : "visible");
        setVar(level, "stroke-dasharray", `${boost * 0.75} 100`);
      },
      { maxRate: 30 },
    );
  },
});
