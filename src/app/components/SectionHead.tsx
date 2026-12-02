type Props = {
  id: string;
  index: string;
  title: string;
  intro?: string;
};

/** Numbered section heading: "02 / Experience". The h2 id labels the section. */
export default function SectionHead({ id, index, title, intro }: Props) {
  return (
    <div className="section-head" data-reveal>
      <p className="section-head__index" aria-hidden="true">
        {index} /
      </p>
      <h2 id={id}>{title}</h2>
      {intro ? <p className="section-head__intro">{intro}</p> : null}
    </div>
  );
}
