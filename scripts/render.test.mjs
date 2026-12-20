import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import { inflateSync } from "node:zlib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { buildResumePdf } from "./build.mjs";
import { collectStrings } from "./schema.mjs";
import { DEFAULT_THEME, THEMES } from "./themes.mjs";

const run = promisify(execFile);
const script = path.join(import.meta.dirname, "render.mjs");
const example = JSON.parse(await readFile(path.join(import.meta.dirname, "../references/example.json"), "utf8"));
const longResume = { ...example, experience: Array.from({ length: 5 }, () => example.experience).flat() };
let dir;

before(async () => { dir = await mkdtemp(path.join(tmpdir(), "resume-")); });
after(() => rm(dir, { recursive: true }));

async function readItems(pdf) {
  const doc = await getDocument({ data: new Uint8Array(pdf), verbosity: 0 }).promise;
  return Promise.all(
    Array.from({ length: doc.numPages }, async (_, i) => (await (await doc.getPage(i + 1)).getTextContent()).items),
  );
}

const toText = (items) => items.map(({ str }) => str).join("").replace(/\s/g, "");
const readPages = async (pdf) => (await readItems(pdf)).map(toText);

/** Pairs of text runs drawn on top of each other: different baselines closer than a line of type. */
function findOverlaps(items) {
  const runs = items
    .filter(({ str }) => str.trim())
    .map(({ str, width, transform }) => ({ str, width, height: Math.abs(transform[3]), x: transform[4], y: transform[5] }));
  return runs.flatMap((a, i) =>
    runs.slice(i + 1).filter((b) => {
      const isClose = Math.abs(a.y - b.y) < Math.min(a.height, b.height) * 0.8;
      const isCrossing = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1;
      return isClose && isCrossing;
    }).map((b) => `${a.str} / ${b.str}`),
  );
}

/** Glyphs mapped to several letters, like a joined "fi". Some resume parsers keep only the first letter. */
function findJoinedLetters(pdf) {
  const raw = pdf.toString("latin1");
  const streams = [...raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].flatMap(([, body]) => {
    try {
      return [inflateSync(Buffer.from(body, "latin1")).toString("latin1")];
    } catch {
      return []; // Not a compressed stream.
    }
  });
  const maps = streams.filter((text) => text.includes("beginbfrange"));
  assert.ok(maps.length > 0, "no character maps found");
  return maps.flatMap((text) => text.match(/<[0-9a-f]{4}(?: ?[0-9a-f]{4})+>/gi) ?? []);
}

const printedStrings = (resume) =>
  collectStrings(resume)
    .filter(([field]) => !field.startsWith("sectionOrder") && !/\.link$/.test(field))
    .map(([, value]) => value.replace(/^https?:\/\//, "").replace(/\s/g, ""));

for (const themeName of Object.keys(THEMES)) {
  test(`${themeName}: every value is extractable text on one page`, async () => {
    const pages = await readPages(await buildResumePdf(example, { themeName }));
    assert.equal(pages.length, 1);
    for (const value of printedStrings(example)) assert.ok(pages[0].includes(value), `missing: ${value}`);
  });

  test(`${themeName}: letters are never joined into one glyph`, async () => {
    const pdf = await buildResumePdf({ name: "Ada", summary: "Setflow profile office affluent waffle fjord -> => != // www" }, { themeName });
    assert.deepEqual(findJoinedLetters(pdf), []);
  });

  test(`${themeName}: long resumes flow onto more pages without losing jobs`, async () => {
    const pages = await readPages(await buildResumePdf(longResume, { themeName }));
    assert.ok(pages.every((text) => text.length > 0));
    assert.equal(pages.join("").split("ExampleTravel").length - 1, 5);
  });

  test(`${themeName}: renders a name alone and Turkish, Cyrillic letters`, async () => {
    const [text] = await readPages(await buildResumePdf({ name: "Şağıç İöü Жук" }, { themeName }));
    assert.ok(text.includes("ŞağıçİöüЖук"));
  });
}

const STRANDED = /(Remote|2017-2021|Mar2021-Present|FrontendEngineer|FrontendDeveloper|ExampleTravel|SampleStudio|experience|projects|education)$/i;

for (const themeName of Object.keys(THEMES)) {
  test(`${themeName}: page breaks strand no titles, overlap no text and respect the margin`, async () => {
    // Growing the summary moves the page break through every position in the job list.
    for (let lines = 1; lines <= 24; lines += 1) {
      const summary = Array(lines).fill("Filler sentence.").join("\n");
      const pages = await readItems(await buildResumePdf({ ...longResume, summary }, { themeName }));
      for (const items of pages.slice(0, -1)) assert.doesNotMatch(toText(items), STRANDED, `${lines} summary lines`);
      for (const items of pages) {
        assert.deepEqual(findOverlaps(items), [], `${lines} summary lines`);
        assert.ok(Math.min(...items.map(({ transform }) => transform[5])) >= THEMES[themeName].padY, "text runs into the bottom margin");
      }
    }
  });
}

test("the default theme exists", () => assert.ok(THEMES[DEFAULT_THEME]));

test("rejects characters the font cannot draw, naming the field", async () => {
  await assert.rejects(buildResumePdf({ name: "Ada", title: "مهندس" }, { themeName: "classic" }), /title: /);
});

test("rejects unknown themes, unknown fields and unsafe links", async () => {
  await assert.rejects(buildResumePdf({ name: "Ada" }, { themeName: "toString" }), /Unknown theme/);
  await assert.rejects(buildResumePdf({ name: "Ada", experiance: [] }, { themeName: "classic" }), /experiance/);
  await assert.rejects(buildResumePdf({ name: "Ada", links: ["javascript:alert(1)"] }, { themeName: "classic" }), /links/);
});

test("command line uses the default theme and only overwrites with --force", async () => {
  const input = path.join(dir, "ada.json");
  const output = path.join(dir, "ada.pdf");
  await writeFile(input, JSON.stringify({ name: "Ada" }));
  assert.match((await run("node", [script, input, output])).stdout, new RegExp(`\\(${DEFAULT_THEME}, 1 page, A4\\)`));
  await assert.rejects(run("node", [script, input, output]), /already exists/);
  await run("node", [script, input, output, "--force", "--theme", "modern", "--size", "letter"]);
});
