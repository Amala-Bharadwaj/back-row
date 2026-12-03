import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { DEFAULT_AMBIENT } from "../src/contrast";
import { type Slide, readDeck } from "../src/deck";
import { rows, slideReport } from "../src/report";
import { PRESETS } from "../src/rooms";

const hall = PRESETS.find((p) => p.id === "hall")!;

async function load(name: string): Promise<Slide[]> {
  const data = new Uint8Array(readFileSync(new URL(`../public/samples/${name}`, import.meta.url)));
  const task = getDocument({ data, verbosity: 0 });
  const doc = await task.promise;
  const slides = await readDeck(doc);
  await task.destroy();
  return slides;
}

describe("sample deck", () => {
  let slides: Slide[];
  beforeAll(async () => {
    slides = await load("lecture.pdf");
  });

  it("reads every slide and its text", () => {
    expect(slides).toHaveLength(7);
    expect(slides[0].width).toBeCloseTo(960, 0);
    expect(slides[0].runs.map((r) => r.text)).toContain("Sorting Algorithms");
  });

  it("flags the chart's tick labels as too small for the lecture hall", () => {
    const report = slideReport(slides[2], hall, DEFAULT_AMBIENT);
    expect(report.smallest?.fontSize).toBeCloseTo(5.6, 1);
    expect(Math.ceil(report.requiredSize)).toBe(23);
    expect(report.tooSmall.map((r) => r.text)).toEqual(expect.arrayContaining(["1", "64", "seconds", "insertion"]));
    const back = rows(slides[2], hall).at(-1)!;
    expect(back.shares!.unreadable).toBeGreaterThan(0.3);
    expect(back.shares!.readable).toBeLessThan(0.5);
  });

  it("flags the grey takeaways and the dark-grey office hours line as low contrast", () => {
    const takeaways = slideReport(slides[5], hall, DEFAULT_AMBIENT).lowContrast;
    expect(takeaways.map(({ run }) => run.text)).toEqual(
      expect.arrayContaining(["Measure before you optimise", "Stability matters for multi-key sorts"]),
    );
    expect(takeaways.map(({ run }) => run.text)).not.toContain("Key takeaways");
    for (const { ratio } of takeaways.filter(({ run }) => run.fontSize === 22)) expect(ratio).toBeLessThan(2.5);
    const questions = slideReport(slides[6], hall, DEFAULT_AMBIENT).lowContrast.map(({ run }) => run.text);
    expect(questions).toEqual(["Office hours: Tuesday 3–5 pm, Room 204"]);
  });

  it("keeps the dark title text on white above the threshold", () => {
    const title = slideReport(slides[0], hall, DEFAULT_AMBIENT);
    expect(title.lowContrast.map(({ run }) => run.text)).not.toContain("Sorting Algorithms");
  });
});

describe("fixed sample deck", () => {
  let slides: Slide[];
  beforeAll(async () => {
    slides = await load("lecture-fixed.pdf");
  });

  it("passes size and contrast for every slide in the lecture hall", () => {
    for (const slide of slides) {
      const report = slideReport(slide, hall, DEFAULT_AMBIENT);
      expect(report.tooSmall, `slide ${slide.number}`).toEqual([]);
      expect(report.lowContrast, `slide ${slide.number}`).toEqual([]);
      expect(rows(slide, hall).at(-1)!.shares!.readable).toBe(1);
    }
  });
});
