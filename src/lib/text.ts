import type { Text } from "@bakingcore/overlay-elements";

/** A text in the languages the plugin speaks. */
export const t = (en: string, fr: string) => ({ en, fr });

/** The text in the user's language, or in English. */
export function say(language: string, text: Text): string {
  if (typeof text === "string") return text;
  return text[language] ?? text[language.split("-")[0] ?? ""] ?? text.en;
}
