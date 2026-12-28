const DARK = "#0b0f17";
const LIGHT = "#ffffff";

/** Black or white, whichever is easier to read on a colour. */
export function readableOn(background: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(background.slice(at, at + 2), 16) / 255 || 0;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  // White needs less contrast than black to look right on saturated colours.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? DARK : LIGHT;
}
