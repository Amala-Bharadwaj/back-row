import { MIN_CONTRAST, contrastRatio } from "./contrast";
import type { Slide, TextRun } from "./deck";
import { type Legibility, type Room, classify, requiredFontSize, rowDistances, screenHeight, textAngle } from "./geometry";

export type Shares = Record<Legibility, number>;

export interface Row {
  number: number;
  distance: number;
  shares: Shares | null;
}

export interface SlideReport {
  smallest: TextRun | null;
  requiredSize: number;
  tooSmall: TextRun[];
  lowContrast: { run: TextRun; ratio: number }[];
}

export function rowShares(slide: Slide, room: Room, distance: number): Shares | null {
  const screen = screenHeight(room, slide.width, slide.height);
  const shares: Shares = { readable: 0, marginal: 0, unreadable: 0 };
  let total = 0;
  for (const run of slide.runs) {
    shares[classify(textAngle(run.fontSize, slide.height, screen, distance))] += run.chars;
    total += run.chars;
  }
  if (total === 0) return null;
  for (const key of Object.keys(shares) as Legibility[]) shares[key] /= total;
  return shares;
}

export function rows(slide: Slide, room: Room): Row[] {
  return rowDistances(room).map((distance, i) => ({ number: i + 1, distance, shares: rowShares(slide, room, distance) }));
}

export function worstRows(slides: Slide[], room: Room): Row[] {
  return rowDistances(room).map((distance, i) => {
    let worst: Shares | null = null;
    for (const slide of slides) {
      const shares = rowShares(slide, room, distance);
      if (shares && (!worst || shares.readable < worst.readable)) worst = shares;
    }
    return { number: i + 1, distance, shares: worst };
  });
}

export function slideReport(slide: Slide, room: Room, ambient: number): SlideReport {
  const back = rowDistances(room).at(-1) ?? room.firstRow;
  const requiredSize = requiredFontSize(back, slide.height, screenHeight(room, slide.width, slide.height));
  const smallest = slide.runs.reduce<TextRun | null>((min, run) => (!min || run.fontSize < min.fontSize ? run : min), null);
  return {
    smallest,
    requiredSize,
    tooSmall: slide.runs.filter((run) => run.fontSize < requiredSize),
    lowContrast: slide.runs
      .map((run) => ({ run, ratio: contrastRatio(run.textLuminance, run.backgroundLuminance, ambient) }))
      .filter(({ ratio }) => ratio < MIN_CONTRAST),
  };
}
