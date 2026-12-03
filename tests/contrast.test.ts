import { describe, expect, it } from "vitest";
import { contrastRatio, luminance, toLinear, toSrgb, washOut } from "../src/contrast";

const white = luminance(255, 255, 255);
const black = luminance(0, 0, 0);

describe("contrastRatio", () => {
  it("is the WCAG ratio with no ambient light", () => {
    expect(contrastRatio(white, black)).toBeCloseTo(21, 9);
    expect(contrastRatio(luminance(0x76, 0x76, 0x76), white)).toBeCloseTo(4.54, 2);
  });

  it("is symmetric", () => {
    expect(contrastRatio(black, white, 0.15)).toBe(contrastRatio(white, black, 0.15));
  });

  it("adds ambient light to both luminances", () => {
    expect(contrastRatio(white, black, 0.15)).toBeCloseTo(1.2 / 0.2, 9);
  });

  it("drops as the room gets brighter", () => {
    const grey = luminance(0x59, 0x59, 0x59);
    const ratios = [0, 0.05, 0.15, 0.3].map((a) => contrastRatio(grey, white, a));
    expect(ratios).toEqual([...ratios].sort((a, b) => b - a));
    expect(ratios[0]).toBeGreaterThan(4.5);
    expect(ratios[3]).toBeLessThan(4.5);
  });
});

describe("washOut", () => {
  it("keeps white and lifts black by the ambient level", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]);
    washOut(pixels, 0.15);
    expect([...pixels.slice(0, 4)]).toEqual([255, 255, 255, 255]);
    expect(pixels[4]).toBe(toSrgb(0.15 / 1.15));
    expect(pixels[7]).toBe(255);
  });

  it("round-trips sRGB through linear light", () => {
    for (let v = 0; v < 256; v++) expect(toSrgb(toLinear(v))).toBe(v);
  });
});
