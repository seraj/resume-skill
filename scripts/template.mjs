import { createElement as h } from "react";
import { Document, Link, Page, Text, View } from "@react-pdf/renderer";

// Everything is real text in reading order, so resume parsers (ATS) can follow it.
// Plain functions receive a context { s, theme, resume } instead of relying on React context.

const SIDEBAR_SECTIONS = ["skills", "education", "certifications"];
const SECTION_TITLES = {
  skills: "Skills", experience: "Experience", projects: "Projects", education: "Education", certifications: "Certifications",
};

const displayUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function label(ctx, value, src, style = {}) {
  if (!value) return null;
  if (!src) return h(Text, { style }, value);
  // Links default to blue, so give them the surrounding text colour.
  return h(Link, { src, style: { color: ctx.theme.colors.text, ...style, ...ctx.s.link } }, value);
}

function divided(ctx, parts, style = {}) {
  const present = parts.filter(Boolean);
  return h(
    View,
    { style: { ...ctx.s.row, ...style } },
    ...present.flatMap((part, i) => (i === 0 ? [part] : [h(Text, { style: ctx.s.sep }, "|"), part])),
  );
}

// ---- Header ----

function contactParts(ctx, style) {
  const { email, phone, location, links } = ctx.resume;
  return {
    direct: [label(ctx, email, email && `mailto:${email}`, style), label(ctx, phone, null, style), label(ctx, location, null, style)].filter(Boolean),
    links: links.map((url) => label(ctx, displayUrl(url), url, style)),
  };
}

function splitHeader(ctx) {
  const { s, resume } = ctx;
  const links = contactParts(ctx, s.muted).links;
  return h(
    View,
    { style: s.splitHeader },
    h(View, { style: s.splitIdentity }, label(ctx, resume.name, null, s.name), label(ctx, resume.title, null, s.title), links.length > 0 && divided(ctx, links, s.contactRow)),
    h(View, { style: s.splitContact }, ...contactParts(ctx, {}).direct),
  );
}

function stackedHeader(ctx, { box = {}, rowStyle = {}, textStyle = {}, mutedStyle = ctx.s.muted } = {}) {
  const { s, resume } = ctx;
  const { direct, links } = contactParts(ctx, mutedStyle);
  return h(
    View,
    { style: box },
    label(ctx, resume.name, null, { ...s.name, ...textStyle }),
    label(ctx, resume.title, null, { ...s.title, ...textStyle }),
    direct.length > 0 && divided(ctx, direct, { ...s.contactRow, ...rowStyle }),
    links.length > 0 && divided(ctx, links, { ...s.contactRow, ...rowStyle, marginTop: 1 }),
  );
}

const HEADERS = {
  split: splitHeader,
  stacked: (ctx) => stackedHeader(ctx),
  centered: (ctx) => stackedHeader(ctx, { box: ctx.s.centered, rowStyle: ctx.s.centeredRow }),
  banner: (ctx) => stackedHeader(ctx, { box: ctx.s.banner, textStyle: ctx.s.onBanner, mutedStyle: ctx.s.onBanner }),
};

// ---- Entries ----
// An entry is a flat list of blocks that each stay whole. The first holds the name, dates and first
// bullet, so a job title can't be stranded at the bottom of a page. Keep the list flat: react-pdf
// squashes a nested group into overlapping text when the group starts near the end of a page.

function bullet(ctx, { text, isSub = false }) {
  const { s } = ctx;
  return h(View, { style: isSub ? { ...s.bullet, ...s.subBullet } : s.bullet }, h(Text, { style: s.mark }, isSub ? "–" : "•"), h(Text, { style: s.bulletText }, text));
}

const flattenPoints = (points = []) =>
  points.flatMap((point) =>
    typeof point === "string" ? [{ text: point }] : [{ text: point.text }, ...point.sub.map((text) => ({ text, isSub: true }))],
  );

/** Groups the head with the first bullet, then draws each block with `frame(content, { isFirst, isLast })`. */
function entryBlocks(ctx, head, points, frame) {
  const [first, ...others] = flattenPoints(points).map((point) => bullet(ctx, point));
  const contents = [[head, first], ...others.map((item) => [item])];
  return contents.map((content, i) => frame(content, { isFirst: i === 0, isLast: i === contents.length - 1 }));
}

const plainFrame = (ctx) => (content, { isLast }) => h(View, { style: isLast ? ctx.s.entryEnd : {}, wrap: false }, ...content);

const ENTRIES = {
  inline(ctx, { name, link, role, period, location, points }) {
    const { s } = ctx;
    const parts = [label(ctx, name, link, s.entryName), label(ctx, role, null, s.entryRole), label(ctx, period, null, s.entryMeta), label(ctx, location, null, s.entryMeta)];
    return entryBlocks(ctx, divided(ctx, parts), points, plainFrame(ctx));
  },
  spread(ctx, { name, link, role, period, location, points }) {
    const { s } = ctx;
    const line = (left, right) => (left || right) && h(View, { style: s.spread }, h(View, { style: s.spreadLeft }, left), right);
    const head = h(
      View,
      null,
      line(label(ctx, name, link, s.entryName), label(ctx, period, null, s.entryMeta)),
      line(label(ctx, role, null, s.entryRole), label(ctx, location, null, s.entryMeta)),
    );
    return entryBlocks(ctx, head, points, plainFrame(ctx));
  },
  timeline(ctx, { name, link, role, period, location, points }) {
    const { s } = ctx;
    const details = divided(ctx, [label(ctx, role, null, s.entryRole), label(ctx, location, null, s.entryMeta)]);
    const head = h(View, null, label(ctx, name, link, s.entryName), details);
    return entryBlocks(ctx, head, points, (content, { isFirst, isLast }) =>
      h(
        View,
        { style: s.timelineEntry, wrap: false },
        h(Text, { style: s.timelineDate }, isFirst && period ? period : ""),
        h(View, { style: isLast ? { ...s.timelineBody, ...s.timelineEnd } : s.timelineBody }, isFirst && h(View, { style: s.timelineDot }), ...content),
      ),
    );
  },
  /** Narrow columns: everything on its own line. */
  stacked(ctx, { name, link, role, period, location }) {
    const { s } = ctx;
    return [h(View, { style: s.entryEnd, wrap: false }, label(ctx, name, link, s.bold), label(ctx, role), label(ctx, period, null, s.entryMeta), label(ctx, location, null, s.entryMeta))];
  },
};

// ---- Sections ----

function skillRows(ctx, isNarrow) {
  const { s, resume } = ctx;
  const groups = resume.languages.length ? [...resume.skills, { label: "Languages", items: resume.languages }] : resume.skills;
  if (isNarrow) {
    return groups.map((group) => h(View, { style: s.skillStack, wrap: false }, h(Text, { style: s.bold }, group.label), h(Text, null, group.items.join(", "))));
  }
  // Each item is its own Text, so rows wrap between items rather than inside them.
  return groups.map(({ label: name, items }) =>
    h(View, { style: s.skillRow, wrap: false }, h(Text, { style: s.bold }, `${name}:`), ...items.map((item, i) => h(Text, null, i < items.length - 1 ? `${item},` : item))),
  );
}

const TO_ENTRY = {
  experience: ({ company, ...rest }) => ({ ...rest, name: company }),
  projects: (project) => project,
  education: ({ school, degree, ...rest }) => ({ ...rest, name: school, role: degree }),
  certifications: ({ issuer, date, ...rest }) => ({ ...rest, role: issuer, period: date }),
};

function sectionBlocks(ctx, key, isNarrow) {
  if (key === "skills") return skillRows(ctx, isNarrow);
  const draw = ENTRIES[isNarrow ? "stacked" : ctx.theme.entry];
  return ctx.resume[key].flatMap((item) => draw(ctx, TO_ENTRY[key](item)));
}

function headingText(ctx, title) {
  const { s, theme } = ctx;
  if (theme.heading === "underline") return h(Text, { style: s.underlineHeading }, title.toUpperCase());
  if (theme.heading === "centered") return h(Text, { style: { ...s.underlineHeading, textAlign: "center" } }, title.toUpperCase());
  if (theme.heading === "comment") return h(Text, { style: s.heading }, `// ${title.toLowerCase()}`);
  return h(Text, { style: s.heading }, title);
}

/** Returns a flat list of blocks, the first holding the section heading. */
function section(ctx, key, isNarrow = false) {
  const { s, theme } = ctx;
  const [first, ...others] = sectionBlocks(ctx, key, isNarrow);
  if (!first) return [];
  const title = SECTION_TITLES[key];
  if (theme.heading === "side") {
    return [
      h(View, { style: { ...s.section, ...s.sideSection }, wrap: false }, h(Text, { style: s.sideHeading }, title), h(View, { style: s.sideBody }, first)),
      ...others.map((block) => h(View, { style: s.sideRest, wrap: false }, block)),
    ];
  }
  const style = theme.heading === "rule" ? { ...s.section, ...s.ruleSection } : s.section;
  return [h(View, { style, wrap: false }, headingText(ctx, title), first), ...others];
}

// ---- Layouts ----

function singleLayout(ctx, size) {
  const { s, theme, resume } = ctx;
  return h(
    Page,
    { size, style: s.page },
    HEADERS[theme.header](ctx),
    label(ctx, resume.summary, null, s.summary),
    ...resume.sectionOrder.flatMap((key) => section(ctx, key)),
  );
}

function sidebarLayout(ctx, size) {
  const { s, resume } = ctx;
  const { direct, links } = contactParts(ctx, {});
  const contact = [...direct, ...links].map((item) => h(View, { style: s.sidebarItem }, item));
  const inSidebar = (key) => SIDEBAR_SECTIONS.includes(key);
  return h(
    Page,
    { size, style: { ...s.page, ...s.sidebarPage } },
    h(View, { style: s.sidebarTint, fixed: true }),
    h(
      View,
      { style: s.columns },
      h(
        View,
        { style: s.sidebar },
        contact.length > 0 && h(View, null, headingText(ctx, "Contact"), ...contact),
        ...resume.sectionOrder.filter(inSidebar).flatMap((key) => section(ctx, key, true)),
      ),
      h(
        View,
        { style: s.main },
        label(ctx, resume.name, null, s.name),
        label(ctx, resume.title, null, s.title),
        label(ctx, resume.summary, null, s.summary),
        ...resume.sectionOrder.filter((key) => !inSidebar(key)).flatMap((key) => section(ctx, key)),
      ),
    ),
  );
}

export function createResumeDocument({ resume, theme, styles, size }) {
  const ctx = { s: styles, theme, resume };
  const page = theme.layout === "sidebar" ? sidebarLayout(ctx, size) : singleLayout(ctx, size);
  return h(Document, { title: `${resume.name} - Resume`, author: resume.name, subject: resume.title }, page);
}
