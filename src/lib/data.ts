import raw from "@/data/portfolioData.json";

/**
 * Single source of truth for all site copy. Edit src/data/portfolioData.json;
 * types are inferred from it, so a missing field shows up as a type error.
 */
export const data = raw;

/** Home-page sections, in order. Ids match the section anchors. */
export const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export type Project = (typeof raw.projects)[number];

export function getProject(id: string): Project | undefined {
  return raw.projects.find((p) => p.id === id);
}

export function getFeaturedProject(): Project {
  return getProject(raw.hero.featuredProjectId) ?? raw.projects[0];
}

export type SkillUse = {
  name: string;
  group: string;
  projects: { id: string; title: string; value: string; label: string }[];
  roles: { company: string; role: string; period: string }[];
  note: string | null;
};

/** "Next.js 16" → "next.js", "OAuth 2.0" → "oauth" — so versions don't block a match. */
const base = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+\d+(\.\d+)*$/, "")
    .trim();

/**
 * For every skill, where it was actually used: projects and roles whose stack
 * lists it (ignoring versions; "Laravel / PHP" matches either), plus any
 * hand-written links and notes from `skillEvidence` in the data file.
 */
export function getSkillUses(): SkillUse[] {
  const extraProjects = raw.skillEvidence.projects as Record<string, string[]>;
  const notes = raw.skillEvidence.notes as Record<string, string>;

  return raw.skills.flatMap((g) =>
    g.items.map((name) => {
      const keys = name.split("/").map(base);
      const uses = (stack: string[]) => stack.some((s) => keys.includes(base(s)));
      const ids = new Set([
        ...raw.projects.filter((p) => uses(p.stack)).map((p) => p.id),
        ...(extraProjects[name] ?? []),
      ]);
      return {
        name,
        group: g.group,
        projects: raw.projects
          .filter((p) => ids.has(p.id))
          .map((p) => ({ id: p.id, title: p.title, ...p.metrics[0] })),
        roles: raw.experience
          .filter((j) => uses(j.stack))
          .map((j) => ({ company: j.company, role: j.role, period: j.period })),
        note: notes[name] ?? null,
      };
    }),
  );
}

/** "https://poll.shraddhau.in/" → "poll.shraddhau.in" */
export function hostOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}
