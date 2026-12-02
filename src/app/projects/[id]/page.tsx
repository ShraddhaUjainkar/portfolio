import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { data, getProject, NAV } from "@/lib/data";
import { isFigure, splitFigures } from "@/lib/figures";
import { delay } from "@/lib/motion";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import Screenshot from "../../components/Screenshot";
import Reveal from "../../components/Reveal";
import ScrollVar from "../../components/ScrollVar";
import CaseToc from "../../components/CaseToc";
import { ArrowLeft, ArrowRight, ArrowUpRight, GitHubIcon } from "../../components/Icons";

type Props = { params: Promise<{ id: string }> };

const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "impact", label: "Impact" },
  { id: "features", label: "Features" },
  { id: "architecture", label: "Architecture" },
];

export const dynamicParams = false;

export function generateStaticParams() {
  return data.projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).id);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: { images: [project.image.src] },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();

  const index = data.projects.findIndex((p) => p.id === id);
  const next = data.projects[(index + 1) % data.projects.length];
  const num = (n: number) => String(n).padStart(2, "0");
  const flow = project.architecture.flow;

  return (
    <>
      <Reveal />
      <SiteHeader
        name={data.meta.name}
        email={data.meta.email}
        availability={data.meta.availability}
        items={NAV}
        base="/"
      />

      <main id="content">
        <div className="wrap">
          <header className="case-hero">
            <div className="case-hero__top intro" style={delay(0)}>
              <Link href="/#projects" className="back">
                <ArrowLeft size={16} /> All projects
              </Link>
              <p className="section-head__index">
                {num(index + 1)} / {project.kicker}
              </p>
            </div>

            <h1 className="hero__name">
              <span className="line">
                <span style={delay(1)}>{project.title}</span>
              </span>
            </h1>
            <p className="case-hero__summary intro" style={delay(3)}>
              {project.summary}
            </p>

            <div className="case-meta intro" style={delay(4)}>
              <dl className="metrics">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd className={isFigure(m.value) ? undefined : "is-label"}>{m.value}</dd>
                  </div>
                ))}
              </dl>
              <dl className="case-meta__facts">
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>Timeline</dt>
                  <dd>{project.timeline}</dd>
                </div>
              </dl>
              <div className="case-meta__actions">
                {project.live ? (
                  <a className="btn btn--primary" href={project.live} target="_blank" rel="noreferrer">
                    Visit live site <ArrowUpRight size={14} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
                <a className="btn" href={project.source} target="_blank" rel="noreferrer">
                  <GitHubIcon size={16} /> Source
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </header>

          <ScrollVar className="case-shot intro intro--fade" start={1} end={0.75}>
            <Screenshot project={project} sizes="(min-width: 1180px) 1100px, 92vw" preload />
          </ScrollVar>

          <div className="case-body">
            <CaseToc items={SECTIONS} />

            <div className="case-sections">
              <section id="problem" className="case-section" aria-labelledby="problem-h">
                <h2 id="problem-h" data-reveal>
                  <span>01</span> Problem
                </h2>
                <p className="case-lede" data-reveal>
                  {project.problem}
                </p>
              </section>

              <section id="solution" className="case-section" aria-labelledby="solution-h">
                <h2 id="solution-h" data-reveal>
                  <span>02</span> Solution
                </h2>
                <p className="case-lede" data-reveal>
                  {project.solution}
                </p>
              </section>

              <section id="impact" className="case-section" aria-labelledby="impact-h">
                <h2 id="impact-h" data-reveal>
                  <span>03</span> Impact
                </h2>
                <p className="impact" data-reveal>
                  {splitFigures(project.impact).map((part, i) =>
                    part.figure ? <mark key={i}>{part.text}</mark> : part.text,
                  )}
                </p>
              </section>

              <section id="features" className="case-section" aria-labelledby="features-h">
                <h2 id="features-h" data-reveal>
                  <span>04</span> Features
                </h2>
                <ul className="features">
                  {project.features.map((f, i) => (
                    <li key={f} data-reveal style={delay(i)}>
                      <span aria-hidden="true">{num(i + 1)}</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </section>

              <section id="architecture" className="case-section" aria-labelledby="arch-h">
                <h2 id="arch-h" data-reveal>
                  <span>05</span> Architecture
                </h2>
                <p data-reveal>{project.architecture.summary}</p>
                <ol
                  className="flow"
                  aria-label="Data flow"
                  style={{ "--n": flow.length } as CSSProperties}
                  data-reveal
                >
                  {flow.map((step, i) => (
                    <li key={step} style={{ "--i": i } as CSSProperties}>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <ul className="slashes" aria-label="Technologies used" data-reveal>
                  {project.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>

        <Link href={`/projects/${next.id}`} className="case-next">
          <div className="wrap">
            <small>Next project · {num(((index + 1) % data.projects.length) + 1)}</small>
            <strong>
              {next.title} <ArrowRight size={40} />
            </strong>
            <span className="case-next__thumb" aria-hidden="true">
              <Image src={next.image.src} alt="" fill sizes="320px" />
            </span>
          </div>
        </Link>
      </main>

      <SiteFooter />
    </>
  );
}
