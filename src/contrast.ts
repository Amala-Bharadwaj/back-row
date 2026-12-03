export const MIN_CONTRAST = 4.5;
export const DEFAULT_AMBIENT = 0.15;

export function toLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function toSrgb(linear: number): number {
  const c = linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, c)) * 255);
}

export function luminance(r: number, g: number, b: number): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(a: number, b: number, ambient = 0): number {
  const hi = Math.max(a, b) + ambient + 0.05;
  const lo = Math.min(a, b) + ambient + 0.05;
  return hi / lo;
}

export function washOut(pixels: Uint8ClampedArray, ambient: number): void {
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) lut[v] = toSrgb((toLinear(v) + ambient) / (1 + ambient));
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = lut[pixels[i]];
    pixels[i + 1] = lut[pixels[i + 1]];
    pixels[i + 2] = lut[pixels[i + 2]];
  }
}
