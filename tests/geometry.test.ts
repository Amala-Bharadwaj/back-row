import { describe, expect, it } from "vitest";
import {
  classify,
  heightForAngle,
  requiredFontSize,
  rowDistances,
  screenHeight,
  textAngle,
  visualAngle,
} from "../src/geometry";
import { PRESETS } from "../src/rooms";

const hall = PRESETS.find((p) => p.id === "hall")!;

describe("visualAngle", () => {
  it("matches the exact angle subtended by a known height", () => {
    const height = 2 * 10 * Math.tan(((0.5 * Math.PI) / 180));
    expect(visualAngle(height, 10)).toBeCloseTo(60, 9);
  });

  it("matches the small-angle approximation for small text", () => {
    expect(visualAngle(0.01, 10)).toBeCloseTo((0.001 * 180 * 60) / Math.PI, 4);
  });

  it("shrinks with distance", () => {
    expect(visualAngle(0.05, 20)).toBeLessThan(visualAngle(0.05, 10));
  });
});

describe("required font size", () => {
  it("is about 23 pt for the back row of the lecture hall on a 16:9 slide", () => {
    const back = rowDistances(hall).at(-1)!;
    expect(back).toBeCloseTo(18.5, 9);
    const screen = screenHeight(hall, 960, 540);
    expect(screen).toBeCloseTo(2.025, 9);
    expect(requiredFontSize(back, 540, screen)).toBeCloseTo(22.96, 2);
  });

  it("round-trips through the angle formula", () => {
    for (const distance of [2, 7.5, 18.5, 40]) {
      const size = requiredFontSize(distance, 540, 2.025);
      expect(textAngle(size, 540, 2.025, distance)).toBeCloseTo(16, 9);
      expect(heightForAngle(visualAngle(0.07, distance), distance)).toBeCloseTo(0.07, 12);
    }
  });

  it("does not depend on the page's point size, only on its proportions", () => {
    const small = requiredFontSize(10, 405, 2) / 405;
    const large = requiredFontSize(10, 540, 2) / 540;
    expect(small).toBeCloseTo(large, 12);
  });
});

describe("classify", () => {
  it("uses 16 and 10 arcminute thresholds", () => {
    expect(classify(16)).toBe("readable");
    expect(classify(15.99)).toBe("marginal");
    expect(classify(10)).toBe("marginal");
    expect(classify(9.99)).toBe("unreadable");
  });
});

describe("rowDistances", () => {
  it("steps back from the first row by the row spacing", () => {
    expect(rowDistances({ screenWidth: 2, firstRow: 2, rowSpacing: 0.9, rows: 3 })).toEqual([2, 2.9, 3.8]);
  });
});
