import type { CSSProperties, ReactNode } from "react";
import { data, getSkillUses, hostOf, NAV } from "@/lib/data";
import { isFigure } from "@/lib/figures";
import { delay } from "@/lib/motion";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import SectionHead from "./components/SectionHead";
import Reveal from "./components/Reveal";
import Trace from "./components/Trace";
import ScrollVar from "./components/ScrollVar";
import PointerGlow from "./components/PointerGlow";
import ProjectShowcase from "./components/ProjectShowcase";
import SkillExplorer from "./components/SkillExplorer";
import ContactComposer from "./components/ContactComposer";
import LocalTime from "./components/LocalTime";
import Avatar from "./components/Avatar";
import { ArrowRight, ArrowUpRight } from "./components/Icons";

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

/** Wraps each highlight phrase in <mark>, leaving the rest as plain text. */
function highlight(text: string, terms: string[]): ReactNode[] {
  if (!terms.length) return [text];
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text
    .split(new RegExp(`(${escaped.join("|")})`, "g"))
    .map((part, i) => (terms.includes(part) ? <mark key={i}>{part}</mark> : part));
}

/** One span per word so CSS can light them up in sequence as `--p` advances. */
function LitText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p className="lit" style={{ "--n": words.length } as CSSProperties}>
      {words.map((w, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

export default function Home() {
  const { meta, links, hero, trace, about, experience, education, projects, contact } = data;
  const skillUses = getSkillUses();
  const [lead, ...restAbout] = about.paragraphs;
  const systems = projects.filter((p) => p.live);

  return (
    <>
      <Reveal />
      <SiteHeader
        name={meta.name}
        email={meta.email}
        availability={meta.availability}
        items={NAV}
      />

      <main id="content">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="hero" aria-labelledby="hero-name">
          <PointerGlow />
          <div className="wrap">
            <h1 id="hero-name" className="hero__name">
              {meta.name.split(" ").map((word, i) => (
                <span key={word} className="line">
                  <span style={delay(i + 1)}>{word} </span>
                </span>
              ))}
            </h1>

            <div className="hero__lower">
              <div>
                <p className="hero__role intro" style={delay(4)}>
                  {meta.role}
                </p>
                <p className="hero__tagline intro" style={delay(5)}>
                  {highlight(hero.tagline, hero.taglineHighlights)}
                </p>
              </div>
              <div className="hero__ctas intro" style={delay(6)}>
                <a className="btn btn--primary" href="#projects">
                  See my work <ArrowRight size={16} />
                </a>
                <a className="btn" href="#contact">
                  Get in touch
                </a>
              </div>
            </div>

            <div className="intro" style={delay(7)}>
              <Trace label={trace.label} layers={trace.layers} />
            </div>
          </div>
        </section>

        {/* Live systems: every deployed project, one click from the running app */}
        <section className="systems" aria-labelledby="systems-h">
          <div className="wrap">
            <p className="systems__label">
              <span id="systems-h">Live systems</span>
              <span>{String(systems.length).padStart(2, "0")} deployed</span>
            </p>
            <ul>
              {systems.map((p, i) => (
                <li key={p.id} data-reveal style={delay(i)}>
                  <a href={p.live ?? undefined} target="_blank" rel="noreferrer">
                    <span className="systems__dot" aria-hidden="true" />
                    <span className="systems__host">
                      {hostOf(p.live)} <ArrowUpRight size={12} />
                    </span>
                    <span className="systems__kind">{p.kicker}</span>
                    {NEW_TAB}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── About ────────────────────────────────────────── */}
        <section id="about" className="section" aria-labelledby="about-h">
          <div className="wrap">
            <SectionHead id="about-h" index="01" title="About" />
            <div className="about">
              <Avatar name={meta.name} shortName={meta.shortName} location={meta.location} />

              <div className="about__text">
                <ScrollVar className="lit-wrap" start={0.9} end={0.65}>
                  <LitText text={lead} />
                </ScrollVar>
                {restAbout.map((p) => (
                  <p key={p.slice(0, 32)} className="about__more" data-reveal>
                    {p}
                  </p>
                ))}
                <p className="now" data-reveal>
                  <span className="now__label">
                    <span className="pulse" aria-hidden="true" /> Now
                  </span>
                  {about.now}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Experience ───────────────────────────────────── */}
        <section id="experience" className="section" aria-labelledby="exp-h">
          <div className="wrap">
            <SectionHead id="exp-h" index="02" title="Experience" />
            <ScrollVar className="timeline" start={0.7} end={0.6}>
              {experience.map((job) => (
                <article key={job.company} className="tl">
                  <p className="tl__period" data-reveal>
                    {job.period} <span>· {job.location}</span>
                  </p>
                  <h3 data-reveal>
                    {job.role} <span>at {job.company}</span>
                  </h3>
                  <ul className="wins">
                    {job.highlights.map((h, i) => (
                      <li key={h.text} data-reveal style={delay(i)}>
                        <b className={isFigure(h.metric) ? undefined : "is-label"}>{h.metric}</b>
                        <span>{h.text}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="slashes" aria-label="Technologies used" data-reveal>
                    {job.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </article>
              ))}

              <h3 className="sr-only">Education</h3>
              {education.map((e) => (
                <article key={e.degree} className="tl tl--edu" data-reveal>
                  <p className="tl__period">{e.period}</p>
                  <h4>
                    {e.degree} <span>at {e.institution}</span>
                  </h4>
                  <p className="tl__score">{e.score}</p>
                </article>
              ))}
            </ScrollVar>
          </div>
        </section>

        {/* ── Projects ─────────────────────────────────────── */}
        <section id="projects" className="section" aria-labelledby="proj-h">
          <div className="wrap">
            <SectionHead
              id="proj-h"
              index="03"
              title="Projects"
              intro="Each one has a short case study: the problem, what I built and what it changed."
            />
            <ProjectShowcase projects={projects} />
          </div>
        </section>

        {/* ── Skills ───────────────────────────────────────── */}
        <section id="skills" className="section" aria-labelledby="skills-h">
          <div className="wrap">
            <SectionHead
              id="skills-h"
              index="04"
              title="Skills"
              intro="Pick a skill to see where I've actually used it. The count beside each one is how many projects and roles it shows up in."
            />
            <div data-reveal>
              <SkillExplorer skills={skillUses} />
            </div>
          </div>
        </section>

        {/* ── Contact ──────────────────────────────────────── */}
        <section id="contact" className="section contact" aria-labelledby="contact-h">
          <PointerGlow />
          <div className="wrap">
            <p className="section-head__index" aria-hidden="true">
              05 / Contact
            </p>
            <div className="contact__grid">
              <div className="contact__intro">
                <h2 id="contact-h" data-reveal>
                  {contact.heading}
                </h2>
                <p className="contact__text" data-reveal>
                  {contact.text}
                </p>
                <div className="contact__meta" data-reveal>
                  <p className="status">
                    <span className="pulse" aria-hidden="true" />
                    {meta.availability}
                  </p>
                  <LocalTime timeZone={contact.timeZone} place={meta.location} />
                </div>
                <ul className="contact__links" data-reveal>
                  <li>
                    <a href={links.github} target="_blank" rel="noreferrer">
                      GitHub <ArrowUpRight size={16} />
                      {NEW_TAB}
                    </a>
                  </li>
                  <li>
                    <a href={links.linkedin} target="_blank" rel="noreferrer">
                      LinkedIn <ArrowUpRight size={16} />
                      {NEW_TAB}
                    </a>
                  </li>
                  <li>
                    <a href={links.freelancer} target="_blank" rel="noreferrer">
                      Freelancer <ArrowUpRight size={16} />
                      {NEW_TAB}
                    </a>
                  </li>
                </ul>
              </div>
              <div data-reveal style={delay(1)}>
                <ContactComposer email={meta.email} intents={contact.intents} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
