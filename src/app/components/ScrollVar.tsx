"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
  /** Viewport fraction (from the top) where the element's top edge starts the progress. */
  start?: number;
  /** Viewport fraction where the element's bottom edge completes it. */
  end?: number;
};

/**
 * Exposes how far an element has travelled through the viewport as a `--p`
 * custom property (0 → 1), so CSS can drive scroll-linked effects. Without
 * JavaScript or with reduced motion, `--p` keeps its stylesheet default of 1.
 */
export default function ScrollVar({ className, children, start = 0.9, end = 0.45 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (start * vh - r.top) / (r.height + (start - end) * vh);
      el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [start, end]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
