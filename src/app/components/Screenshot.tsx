import Image from "next/image";
import { hostOf, type Project } from "@/lib/data";

type Props = {
  project: Project;
  sizes: string;
  /** Preload when the image is the page's main visual (LCP candidate). */
  preload?: boolean;
  /** Decorative when a nearby heading already names the project. */
  decorative?: boolean;
};

/** Project screenshot inside a minimal browser frame showing the live host. */
export default function Screenshot({ project, sizes, preload, decorative }: Props) {
  const host = hostOf(project.live) ?? hostOf(project.source);
  return (
    <div className="frame">
      <div className="frame__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{host}</span>
      </div>
      <div className="frame__img">
        <Image
          src={project.image.src}
          alt={decorative ? "" : project.image.alt}
          fill
          sizes={sizes}
          preload={preload}
        />
      </div>
    </div>
  );
}
