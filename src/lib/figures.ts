/**
 * The signal colour is reserved for real numbers. These helpers decide what
 * counts as one, so labels like "REST" or "Strategy" stay neutral.
 */

/** "−35%", "<50 ms", "1,000+" are figures; "REST", "PDF · DOCX" are labels. */
export const isFigure = (value: string) => /^[<>≤≥~+\-−]?\s?\d/.test(value.trim());

const FIGURE = /(\d[\d,]*(?:\.\d+)?\+?%?(?:\s(?:ms|seconds?)\b)?)/;

/** Splits a sentence so the numbers in it (with their unit) can be marked up. */
export function splitFigures(text: string): { text: string; figure: boolean }[] {
  return text
    .split(FIGURE)
    .map((part, i) => ({ text: part, figure: i % 2 === 1 }))
    .filter((part) => part.text);
}
