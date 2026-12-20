import { existsSync } from "node:fs";
import path from "node:path";
import { Font } from "@react-pdf/renderer";
import * as fontkit from "fontkit";

const SUBSETS = ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek", "greek-ext"];
const WEIGHTS = [400, 500, 700];

const fontFile = (font, subset, weight) =>
  path.join(import.meta.dirname, "node_modules/@fontsource", font, "files", `${font}-${subset}-${weight}-normal.woff`);

const availableSubsets = (font) => SUBSETS.filter((subset) => WEIGHTS.every((weight) => existsSync(fontFile(font, subset, weight))));

/** Registers a font and returns its stack: one family per subset, so missing glyphs fall through. */
export function registerFont(font) {
  const subsets = availableSubsets(font);
  if (subsets.length === 0) throw new Error(`Font "${font}" is not installed. Run npm install in ${import.meta.dirname}.`);
  // Automatic hyphenation splits product names and confuses resume parsers.
  Font.registerHyphenationCallback((word) => [word]);
  return subsets.map((subset) => {
    const family = `${font}-${subset}`;
    Font.register({ family, fonts: WEIGHTS.map((fontWeight) => ({ src: fontFile(font, subset, fontWeight), fontWeight })) });
    return family;
  });
}

/** Returns a function listing the characters in a string that the font can't draw at every weight. */
export function createCoverageCheck(font) {
  const fonts = availableSubsets(font).map((subset) => WEIGHTS.map((weight) => fontkit.openSync(fontFile(font, subset, weight))));
  const isDrawable = (char) =>
    /\s/u.test(char) || fonts.some((weights) => weights.every((face) => face.hasGlyphForCodePoint(char.codePointAt(0))));
  return (value) => [...new Set(value)].filter((char) => !isDrawable(char));
}
