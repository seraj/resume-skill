import { StyleSheet } from "@react-pdf/renderer";

const SIDEBAR_WIDTH = 178;

// A joined "fi" is one glyph, and some PDF readers and resume parsers then read "profile" as "profle".
const NO_JOINED_LETTERS = { liga: 0, clig: 0, calt: 0 };

export function createStyles(theme, fontFamily) {
  const { colors: c, size, padX, padY, gap } = theme;
  return StyleSheet.create({
    page: { paddingVertical: padY, paddingHorizontal: padX, fontFamily, fontSize: size, color: c.text, lineHeight: 1.45, fontFeatureSettings: NO_JOINED_LETTERS },
    bold: { fontWeight: 700 },
    muted: { color: c.muted },
    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline" },
    sep: { color: c.rule, marginHorizontal: 5 },
    link: { textDecoration: "none" },

    name: { fontSize: size * 2.5, fontWeight: 700, lineHeight: 1.15, color: c.accent },
    title: { fontSize: size * 1.2, marginTop: 3 },
    splitHeader: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
    splitIdentity: { flex: 1 },
    splitContact: { alignItems: "flex-end", gap: 2, marginTop: 2 },
    contactRow: { marginTop: 5, fontSize: size * 0.95, color: c.muted },
    centered: { alignItems: "center", textAlign: "center" },
    centeredRow: { justifyContent: "center" },
    banner: { backgroundColor: c.tint, marginTop: -padY, marginHorizontal: -padX, paddingVertical: 26, paddingHorizontal: padX, color: c.onTint },
    onBanner: { color: c.onTint },

    summary: { marginTop: gap },
    section: { marginTop: gap },
    ruleSection: { borderTopWidth: 0.6, borderTopColor: c.rule, paddingTop: gap - 2 },
    sideSection: { flexDirection: "row" },
    sideHeading: { width: 92, fontWeight: 700, color: c.accent },
    sideBody: { flex: 1 },
    sideRest: { paddingLeft: 92 },
    heading: { fontSize: size * 1.42, fontWeight: 700, color: c.accent, marginBottom: 6 },
    underlineHeading: {
      fontSize: size * 1.1, fontWeight: 700, letterSpacing: 0.8, color: c.accent,
      borderBottomWidth: 0.8, borderBottomColor: c.rule, paddingBottom: 2, marginBottom: 6,
    },

    skillRow: { flexDirection: "row", flexWrap: "wrap", columnGap: 5, marginBottom: 2.5 },
    skillStack: { marginBottom: 6 },

    entryEnd: { marginBottom: gap * 0.6 },
    entryName: { fontSize: size * 1.18, fontWeight: 700 },
    entryRole: { fontWeight: 500 },
    entryMeta: { fontSize: size * 0.92, color: c.muted },
    spread: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 12 },
    spreadLeft: { flex: 1 },
    timelineEntry: { flexDirection: "row" },
    timelineDate: { width: 92, paddingTop: 1.5, paddingRight: 10, fontSize: size * 0.92, color: c.muted },
    timelineBody: { flex: 1, borderLeftWidth: 1, borderLeftColor: c.rule, paddingLeft: 12 },
    timelineEnd: { paddingBottom: gap * 0.7 },
    timelineDot: { position: "absolute", left: -3.5, top: 4, width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent },

    bullet: { flexDirection: "row", paddingTop: 1.5, paddingLeft: 8 },
    subBullet: { paddingLeft: 20 },
    mark: { width: 9 },
    bulletText: { flex: 1 },

    sidebarPage: { paddingHorizontal: 0 },
    sidebarTint: { position: "absolute", top: 0, bottom: 0, left: 0, width: SIDEBAR_WIDTH, backgroundColor: c.tint },
    columns: { flexDirection: "row" },
    sidebar: { width: SIDEBAR_WIDTH, paddingHorizontal: 18 },
    sidebarItem: { marginBottom: 3 },
    main: { flex: 1, paddingLeft: 22, paddingRight: 30 },
  });
}
