"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Layer = { layer: string; tech: string; metric: string; note: string };

/**
 * One request travelling through the stack. The signal steps from layer to
 * layer on its own; hovering, focusing or tapping a layer takes over.
 */
export default function Trace({ label, layers }: { label: string; layers: Layer[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Only animate while the trace is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: "0px 0px -60px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % layers.length), 2600);
    return () => clearInterval(t);
  }, [paused, inView, layers.length]);

  return (
    <div
      ref={ref}
      className="trace"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <p className="trace__label">
        <span>{label}</span>
        <span aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(layers.length).padStart(2, "0")}
        </span>
      </p>
      <ol className="trace__rail">
        {layers.map((l, i) => (
          <li
            key={l.layer}
            data-state={i === active ? "active" : i < active ? "done" : "todo"}
            style={{ "--i": i } as CSSProperties}
          >
            <button
              type="button"
              aria-current={i === active ? "step" : undefined}
              onClick={() => setActive(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i);
              }}
              onFocus={() => setActive(i)}
            >
              <span className="trace__node" aria-hidden="true" />
              <span className="trace__layer">{l.layer}</span>
              <span className="trace__metric">{l.metric}</span>
              <span className="trace__note">{l.note}</span>
              <span className="trace__tech">{l.tech}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
