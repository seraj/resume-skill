// Each theme is data only. template.mjs knows how to draw every header, heading and entry variant.
//   layout:  single | sidebar
//   header:  split | centered | stacked | banner
//   heading: rule | underline | centered | comment | side
//   entry:   inline | spread | timeline

export const DEFAULT_THEME = "classic";

const INK = "#1f2328";
const GREY = "#57606a";
const LINE = "#d0d7de";

const base = {
  layout: "single",
  header: "stacked",
  heading: "underline",
  entry: "spread",
  size: 9,
  padX: 40,
  padY: 36,
  gap: 12,
  colors: { text: INK, muted: GREY, rule: LINE, accent: INK },
};

const theme = (overrides) => ({ ...base, ...overrides, colors: { ...base.colors, ...overrides.colors } });

export const THEMES = {
  classic: theme({
    label: "Classic",
    description: "Clean single column with thin dividers. Suits almost any role.",
    font: "ubuntu",
    header: "split",
    heading: "rule",
    entry: "inline",
  }),
  modern: theme({
    label: "Modern",
    description: "Blue accents with dates aligned right. Good for tech and product roles.",
    font: "inter",
    size: 8.8,
    colors: { accent: "#1d4ed8", rule: "#bfdbfe" },
  }),
  minimal: theme({
    label: "Minimal",
    description: "Section names in the left margin and lots of white space. Good for design and short resumes.",
    font: "inter",
    size: 8.6,
    heading: "side",
    padX: 46,
    padY: 46,
    gap: 18,
    colors: { muted: "#6b7280" },
  }),
  executive: theme({
    label: "Executive",
    description: "Centered serif with navy details. Good for leadership, finance and consulting.",
    font: "source-serif-4",
    size: 9.6,
    header: "centered",
    heading: "centered",
    colors: { accent: "#1e3a5f", rule: "#9fb0c3" },
  }),
  academic: theme({
    label: "Academic",
    description: "Traditional book serif in black. Good for research, teaching and law.",
    font: "eb-garamond",
    size: 10.6,
    header: "centered",
    heading: "underline",
    padX: 50,
    colors: { text: "#111111", muted: "#444444", rule: "#111111", accent: "#111111" },
  }),
  compact: theme({
    label: "Compact",
    description: "Smaller type and tight spacing. Good for fitting a long career on fewer pages.",
    font: "ibm-plex-sans",
    size: 8.1,
    header: "split",
    entry: "inline",
    padX: 30,
    padY: 26,
    gap: 7,
    colors: { accent: "#0f766e" },
  }),
  sidebar: theme({
    label: "Sidebar",
    description: "Contact details, skills and education in a tinted side column. Good when a person reads it first.",
    font: "ibm-plex-sans",
    layout: "sidebar",
    size: 8.8,
    colors: { accent: "#334e68", rule: "#bcccdc", tint: "#eef2f6" },
  }),
  banner: theme({
    label: "Banner",
    description: "Full-width dark header. Good for marketing, sales and creative roles.",
    font: "inter",
    size: 8.8,
    header: "banner",
    colors: { accent: "#7a2e3a", rule: "#e3cdd1", tint: "#7a2e3a", onTint: "#ffffff" },
  }),
  developer: theme({
    label: "Developer",
    description: "Monospaced type with code-comment headings. Good for engineering roles.",
    font: "jetbrains-mono",
    size: 8,
    heading: "comment",
    colors: { accent: "#1a7f37" },
  }),
  timeline: theme({
    label: "Timeline",
    description: "Dates down the left beside a connecting line. Good for showing steady progression.",
    font: "ubuntu",
    header: "split",
    entry: "timeline",
    colors: { accent: "#b45309", rule: "#e7c9a5" },
  }),
};
