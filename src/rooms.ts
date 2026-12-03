import type { Room } from "./geometry";

export interface Preset extends Room {
  id: string;
  label: string;
}

export const PRESETS: Preset[] = [
  { id: "classroom", label: "Classroom, 30 seats", screenWidth: 2.0, firstRow: 2.0, rowSpacing: 0.9, rows: 6 },
  { id: "hall", label: "Lecture hall, 200 seats", screenWidth: 3.6, firstRow: 3.5, rowSpacing: 1.0, rows: 16 },
];
