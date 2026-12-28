/** The little that elements need to draw. */

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  name = "",
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = name;
  node.append(...children);
  return node;
}

/** States come many times per second: the page is only touched for a change. */
export function write(node: Node, text: string | number): void {
  const next = String(text);
  if (node.textContent !== next) node.textContent = next;
}

export function setVar(node: HTMLElement | SVGElement, name: string, value: string): void {
  if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
}

/** Plays an animation without waiting for it. */
export function animate(node: Element, frames: Keyframe[], duration: number): void {
  node.animate(frames, { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
}

/** Plays the exit of an element, and tells when it is over. */
export async function leave(node: Element, last: Keyframe): Promise<void> {
  const duration = 300;
  const animation = node.animate([{}, last], { duration, easing: "ease-in", fill: "forwards" });
  // Cancelling it is not an error.
  animation.finished.catch(() => {});
  // OBS may pause animations of a source that is not shown, but not timers.
  await new Promise((resolve) => setTimeout(resolve, duration));
  animation.cancel();
}

export const bump = (node: Element): void =>
  animate(node, [{ transform: "scale(1.45)" }, { transform: "scale(1)" }], 450);

const fitted = new WeakMap<HTMLElement, string>();
const keyOf = (node: HTMLElement) =>
  `${node.clientWidth} ${node.textContent} ${getComputedStyle(node).fontFamily}`;

/**
 * Makes a text smaller, through `--fit`, when it is too long for its place.
 * Measuring is slow, so it is only done when the text or the place changed.
 */
export function fit(node: HTMLElement, smallest: number): void {
  const key = keyOf(node);
  if (fitted.get(node) === key) return;
  fitted.set(node, key);
  node.style.setProperty("--fit", "1");
  const { paddingLeft, paddingRight } = getComputedStyle(node);
  const padding = Number.parseFloat(paddingLeft) + Number.parseFloat(paddingRight) || 0;
  const ratio = (node.clientWidth - padding) / (node.scrollWidth - padding);
  if (ratio < 1) node.style.setProperty("--fit", String(Math.max(smallest, ratio * 0.98)));
}

/** Like `fit`, but goes to a second line rather than become too small. */
export function fitTwoLines(node: HTMLElement, smallest: number): void {
  const key = keyOf(node);
  if (fitted.get(node) === key) return;
  node.classList.remove("two");
  fit(node, 0.1);
  if (Number(node.style.getPropertyValue("--fit")) < 0.7) {
    node.classList.add("two");
    let scale = 0.7;
    const set = () => node.style.setProperty("--fit", String(scale));
    set();
    // Words that are too long, or a third line.
    const overflows = () =>
      node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight + 1;
    while (overflows() && scale > smallest) {
      scale -= 0.04;
      set();
    }
  }
}
