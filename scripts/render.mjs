#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { buildResumePdf } from "./build.mjs";
import { DEFAULT_THEME, THEMES } from "./themes.mjs";

const SIZES = ["A4", "LETTER"];
const USAGE = `Usage: node render.mjs <resume.json> <output.pdf> [--theme ${DEFAULT_THEME}] [--size A4|LETTER] [--force]
       node render.mjs --list-themes`;

function listThemes() {
  return Object.entries(THEMES)
    .map(([name, { description }]) => `${name}${name === DEFAULT_THEME ? " (default)" : ""}: ${description}`)
    .join("\n");
}

function readArguments() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      theme: { type: "string", default: DEFAULT_THEME },
      size: { type: "string", default: "A4" },
      force: { type: "boolean", default: false },
      "list-themes": { type: "boolean", default: false },
    },
  });
  if (values["list-themes"]) return { isListing: true };
  const [input, output] = positionals;
  const size = values.size.toUpperCase();
  if (positionals.length !== 2 || !output.toLowerCase().endsWith(".pdf") || !SIZES.includes(size)) throw new Error(USAGE);
  return { input, output, size, themeName: values.theme.toLowerCase(), force: values.force };
}

async function main() {
  const args = readArguments();
  if (args.isListing) {
    process.stdout.write(`${listThemes()}\n`);
    return;
  }
  const data = JSON.parse(await readFile(args.input, "utf8"));
  const pdf = await buildResumePdf(data, args);
  await writeFile(args.output, pdf, { flag: args.force ? "w" : "wx" });
  const pages = pdf.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
  process.stdout.write(`Wrote ${args.output} (${args.themeName}, ${pages} page${pages === 1 ? "" : "s"}, ${args.size})\n`);
}

main().catch((error) => {
  const message = error.code === "EEXIST" ? `${error.path} already exists. Pass --force to replace it.` : error.message;
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
