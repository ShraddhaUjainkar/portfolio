"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { SkillUse } from "@/lib/data";
import { isFigure } from "@/lib/figures";
import { ArrowRight } from "./Icons";

const hits = (s: SkillUse) => s.projects.length + s.roles.length;

/**
 * Skills as layers of the stack. Picking a skill "greps" the work on this site
 * for it and lists every project and role that actually used it.
 */
export default function SkillExplorer({ skills }: { skills: SkillUse[] }) {
  const [picked, setPicked] = useState(
    () => skills.reduce((best, s) => (hits(s) > hits(best) ? s : best), skills[0]).name,
  );
  const current = skills.find((s) => s.name === picked) ?? skills[0];
  const groups = [...new Set(skills.map((s) => s.group))];

  const readout = <Readout key={current.name} skill={current} />;

  return (
    <div className="sx">
      <div className="sx__layers">
        {groups.map((group, gi) => (
          <div key={group} className="sx__layer" data-current={group === current.group}>
            <p className="sx__label">
              <span>L{gi + 1}</span> {group}
            </p>
            <ul className="sx__skills">
              {skills
                .filter((s) => s.group === group)
                .map((s) => (
                  <li key={s.name}>
                    <button
                      type="button"
                      aria-pressed={s.name === current.name}
                      onClick={() => setPicked(s.name)}
                    >
                      {s.name}
                      {hits(s) ? (
                        <sup>
                          <span aria-hidden="true">×{hits(s)}</span>
                          <span className="sr-only">
                            , {hits(s)} {hits(s) === 1 ? "use" : "uses"}
                          </span>
                        </sup>
                      ) : null}
                    </button>
                  </li>
                ))}
            </ul>
            {/* Small screens: the result opens right under the layer you tapped */}
            {group === current.group ? (
              <div className="sx__inline" aria-live="polite">
                {readout}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="sx__side" aria-live="polite">
        {readout}
      </div>
    </div>
  );
}

function Readout({ skill }: { skill: SkillUse }) {
  const total = hits(skill);
  let line = 0;
  const next = () => ({ "--i": line++ }) as CSSProperties;

  return (
    <div className="readout">
      <div className="frame__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>~/work · zsh</span>
      </div>
      <div className="readout__body">
        <p className="readout__cmd">
          <span aria-hidden="true">$ grep -r </span>
          <span className="sr-only">Where I have used </span>
          <span className="readout__q" style={{ "--len": skill.name.length + 2 } as CSSProperties}>
            &quot;{skill.name}&quot;
          </span>
          <span aria-hidden="true"> ~/work</span>
          <i className="readout__caret" aria-hidden="true" />
        </p>

        {total ? (
          <ol className="readout__hits">
            {skill.projects.map((p) => (
              <li key={p.id} style={next()}>
                <Link href={`/projects/${p.id}`}>
                  <span className="readout__kind">project</span>
                  <span className="readout__title">
                    {p.title} <ArrowRight size={14} />
                  </span>
                  <span className={isFigure(p.value) ? "readout__meta" : "readout__meta is-label"}>
                    {p.value} {p.label}
                  </span>
                </Link>
              </li>
            ))}
            {skill.roles.map((r) => (
              <li key={r.company} style={next()}>
                <a href="#experience">
                  <span className="readout__kind">role</span>
                  <span className="readout__title">
                    {r.role} · {r.company}
                  </span>
                  <span className="readout__meta">{r.period}</span>
                </a>
              </li>
            ))}
          </ol>
        ) : null}

        {skill.note ? (
          <p className="readout__note" style={next()}>
            {skill.note}
          </p>
        ) : null}

        <p className="readout__sum" style={next()}>
          {total ? `${total} ${total === 1 ? "match" : "matches"}` : "no public matches"} ·{" "}
          {skill.group.toLowerCase()}
        </p>
      </div>
    </div>
  );
}
