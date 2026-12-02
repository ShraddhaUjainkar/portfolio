"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/lib/data";
import { isFigure } from "@/lib/figures";
import Screenshot from "./Screenshot";
import { ArrowRight, ArrowUpRight } from "./Icons";

const num = (n: number) => String(n).padStart(2, "0");

/**
 * Projects as a scroll-driven showcase. On wide screens the text scrolls past
 * a pinned stage whose screenshot wipes to the project currently in focus; on
 * narrow screens each project simply carries its own screenshot.
 */
export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="showcase">
      <ol className="showcase__steps">
        {projects.map((p, i) => (
          <li
            key={p.id}
            ref={(el) => {
              steps.current[i] = el;
            }}
            data-index={i}
            data-active={i === active}
            className="step"
          >
            <p className="step__top">
              <b>{num(i + 1)}</b>
              <span>{p.kicker}</span>
            </p>
            <h3>
              <Link href={`/projects/${p.id}`}>{p.title}</Link>
            </h3>
            <div className="step__shot">
              <Screenshot project={p} sizes="100vw" decorative />
            </div>
            <p className="step__summary">{p.summary}</p>
            <dl className="metrics">
              {p.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd className={isFigure(m.value) ? undefined : "is-label"}>{m.value}</dd>
                </div>
              ))}
            </dl>
            <ul className="slashes" aria-label="Technologies used">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="step__links">
              <Link className="link link--lead" href={`/projects/${p.id}`}>
                Case study
                <span className="sr-only">: {p.title}</span> <ArrowRight size={16} />
              </Link>
              {p.live ? (
                <a className="link" href={p.live} target="_blank" rel="noreferrer">
                  Live <ArrowUpRight size={14} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
              <a className="link" href={p.source} target="_blank" rel="noreferrer">
                Source <ArrowUpRight size={14} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </li>
        ))}
      </ol>

      <div className="showcase__stage" aria-hidden="true">
        <div className="showcase__sticky">
          {/* Mouse shortcut to the case study in focus; keyboard users get the step links. */}
          <Link
            href={`/projects/${projects[active].id}`}
            className="showcase__slides"
            tabIndex={-1}
          >
            <span className="showcase__cta">
              View case study <ArrowRight size={14} />
            </span>
            {projects.map((p, i) => (
              <div
                key={p.id}
                className="showcase__slide"
                data-state={i === active ? "active" : i < active ? "past" : "next"}
              >
                <Screenshot
                  project={p}
                  sizes="(min-width: 1180px) 620px, 52vw"
                  decorative
                />
              </div>
            ))}
          </Link>
          <p
            className="showcase__meter"
            style={{ "--p": (active + 1) / projects.length } as CSSProperties}
          >
            <span>{num(active + 1)}</span>
            <i />
            <span>{num(projects.length)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
