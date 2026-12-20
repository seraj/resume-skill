import { renderToBuffer } from "@react-pdf/renderer";
import { z } from "zod";
import { createCoverageCheck, registerFont } from "./fonts.mjs";
import { collectStrings, resumeSchema } from "./schema.mjs";
import { createStyles } from "./styles.mjs";
import { createResumeDocument } from "./template.mjs";
import { THEMES } from "./themes.mjs";

function parseResume(data) {
  const result = resumeSchema.safeParse(data);
  if (!result.success) throw new Error(`Not a valid resume:\n${z.prettifyError(result.error)}`);
  return result.data;
}

function assertDrawable(resume, theme) {
  const findMissing = createCoverageCheck(theme.font);
  const problems = collectStrings(resume).flatMap(([path, value]) => {
    const missing = findMissing(value);
    return missing.length ? [`  ${path}: ${missing.join(" ")}`] : [];
  });
  if (problems.length) throw new Error(`The ${theme.label} theme's font cannot draw these characters:\n${problems.join("\n")}`);
}

/** Validates resume data and returns it as a PDF buffer in the chosen theme. */
export async function buildResumePdf(data, { themeName, size = "A4" }) {
  if (!Object.hasOwn(THEMES, themeName)) throw new Error(`Unknown theme "${themeName}". Choose one of: ${Object.keys(THEMES).join(", ")}`);
  const theme = THEMES[themeName];
  const resume = parseResume(data);
  assertDrawable(resume, theme);
  const styles = createStyles(theme, registerFont(theme.font));
  return renderToBuffer(createResumeDocument({ resume, theme, styles, size }));
}
