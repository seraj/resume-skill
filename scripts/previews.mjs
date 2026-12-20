#!/usr/bin/env node
// Maintainer script: redraws ../previews from references/example.json. Run with `npm run previews`.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { pdf as openPdf } from "pdf-to-img";
import { buildResumePdf } from "./build.mjs";
import { THEMES } from "./themes.mjs";

const root = path.join(import.meta.dirname, "..");
const outDir = path.join(root, "previews");
const SCALE = 1.6;
const COLUMNS = 5;
const THUMB = { width: 420, height: 594, gap: 28, caption: 44 };

async function drawPreview(data, themeName) {
  const pages = await openPdf(await buildResumePdf(data, { themeName }), { scale: SCALE });
  const png = await pages.getPage(1);
  await writeFile(path.join(outDir, `${themeName}.png`), png);
  return { png, label: THEMES[themeName].label };
}

async function drawOverview(previews) {
  const cellWidth = THUMB.width + THUMB.gap;
  const cellHeight = THUMB.height + THUMB.caption + THUMB.gap;
  const canvas = createCanvas(COLUMNS * cellWidth + THUMB.gap, Math.ceil(previews.length / COLUMNS) * cellHeight + THUMB.gap);
  const draw = canvas.getContext("2d");
  draw.fillStyle = "#e5e7eb";
  draw.fillRect(0, 0, canvas.width, canvas.height);
  draw.font = "bold 24px sans-serif";
  for (const [i, { png, label }] of previews.entries()) {
    const x = THUMB.gap + (i % COLUMNS) * cellWidth;
    const y = THUMB.gap + Math.floor(i / COLUMNS) * cellHeight;
    draw.drawImage(await loadImage(png), x, y, THUMB.width, THUMB.height);
    draw.fillStyle = "#1f2328";
    draw.fillText(`${i + 1}. ${label}`, x, y + THUMB.height + 32);
  }
  await writeFile(path.join(outDir, "all.png"), canvas.toBuffer("image/png"));
}

const data = JSON.parse(await readFile(path.join(root, "references/example.json"), "utf8"));
await mkdir(outDir, { recursive: true });
const previews = [];
for (const themeName of Object.keys(THEMES)) previews.push(await drawPreview(data, themeName));
await drawOverview(previews);
