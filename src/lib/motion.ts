import type { CSSProperties } from "react";

/** Stagger index for `.intro` and `[data-reveal]` animations (70 ms / 60 ms steps). */
export const delay = (i: number) => ({ "--i": i }) as CSSProperties;
