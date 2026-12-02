"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = { name: string; shortName: string; location: string };

/** Code lines on the back monitor: [indent, width, colour]. Drawn twice for a seamless scroll. */
const CODE: [number, number, "sig" | "txt" | "live" | "dim"][] = [
  [0, 34, "sig"],
  [8, 52, "txt"],
  [8, 30, "live"],
  [16, 44, "dim"],
  [16, 26, "txt"],
  [8, 18, "sig"],
  [0, 10, "txt"],
  [0, 40, "sig"],
  [8, 58, "dim"],
  [8, 36, "live"],
  [16, 22, "txt"],
  [0, 12, "txt"],
];
const LINE = 8;
const BLOCK = CODE.length * LINE;

const WAVE_MS = 2600;

/**
 * Illustrated avatar at her desk. While the About section is on screen she
 * blinks, breathes, types and looks toward the pointer; she waves when the
 * section scrolls into view (or when clicked). The real photo is one toggle away.
 */
export default function Avatar({ name, shortName, location }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [waving, setWaving] = useState(false);
  const [real, setReal] = useState(false);
  const waveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const wave = useCallback(() => {
    if (waveTimer.current) return; // already mid-wave
    setWaving(true);
    waveTimer.current = setTimeout(() => {
      setWaving(false);
      waveTimer.current = undefined;
    }, WAVE_MS);
  }, []);

  // Animate only while visible; wave each time the avatar comes into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) wave();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(waveTimer.current);
    };
  }, [wave]);

  // Eyes (and a slight head tilt) follow the pointer while the avatar is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      // Face sits about 35% down the illustration.
      const dx = (x - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const dy = (y - (r.top + r.height * 0.35)) / (window.innerHeight / 2);
      el.style.setProperty("--lx", Math.max(-1, Math.min(1, dx)).toFixed(3));
      el.style.setProperty("--ly", Math.max(-1, Math.min(1, dy)).toFixed(3));
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      el.style.setProperty("--lx", "0");
      el.style.setProperty("--ly", "0");
    };
  }, [active]);

  return (
    <figure className="portrait" data-reveal="clip">
      <div
        ref={ref}
        className="av"
        data-active={active && !real}
        data-wave={waving}
        data-real={real}
      >
        <svg
          className="av__svg"
          viewBox="0 0 340 425"
          role="img"
          aria-label={`Illustration of ${shortName} at her desk, typing on a laptop`}
          onClick={wave}
        >
          <defs>
            <linearGradient id="av-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a1d18" />
              <stop offset="1" stopColor="#10120f" />
            </linearGradient>
            <radialGradient id="av-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#f2a93b" stopOpacity="0.16" />
              <stop offset="1" stopColor="#f2a93b" stopOpacity="0" />
            </radialGradient>
            <clipPath id="av-screen">
              <rect x="14" y="192" width="100" height="64" rx="2" />
            </clipPath>
          </defs>

          {/* Room */}
          <rect width="340" height="425" fill="url(#av-wall)" />
          <g className="av__grid" stroke="#262923" strokeWidth="1" opacity="0.5">
            {[48, 96, 144, 192, 240, 288].map((x) => (
              <line key={`v${x}`} x1={x} y1="0" x2={x} y2="360" />
            ))}
            {[48, 96, 144, 192, 240, 288, 336].map((y) => (
              <line key={`h${y}`} x1="0" y1={y} x2="340" y2={y} />
            ))}
          </g>
          <circle cx="170" cy="160" r="150" fill="url(#av-glow)" />

          {/* Wall frame + shelf with a plant */}
          <rect x="254" y="58" width="64" height="84" rx="3" fill="#141613" stroke="#3a3e36" />
          <g className="av__frame-text">
            <text x="264" y="88">BUILD</text>
            <text x="264" y="103">SOLVE</text>
            <text x="264" y="118">REPEAT</text>
          </g>
          <rect x="236" y="168" width="104" height="4" fill="#2b2e28" />
          <path d="M300 168h20l-3 -20h-14z" fill="#2b2e28" />
          <g className="av__plant" fill="#5b8a52">
            <ellipse cx="305" cy="138" rx="5" ry="12" transform="rotate(-25 305 138)" />
            <ellipse cx="315" cy="136" rx="5" ry="12" transform="rotate(20 315 136)" />
            <ellipse cx="310" cy="132" rx="4" ry="13" />
          </g>

          {/* Back monitor with scrolling code */}
          <rect x="64" y="262" width="8" height="98" fill="#22251f" />
          <rect x="8" y="186" width="112" height="76" rx="6" fill="#0b0c0a" stroke="#3a3e36" />
          <g clipPath="url(#av-screen)">
            <g className="av__code">
              {[0, BLOCK].map((offset) =>
                CODE.map(([indent, w, tone], i) => (
                  <rect
                    key={`${offset}-${i}`}
                    className={`av__c av__c--${tone}`}
                    x={20 + indent}
                    y={198 + offset + i * LINE}
                    width={w}
                    height="3"
                    rx="1.5"
                  />
                )),
              )}
            </g>
          </g>

          {/* Her */}
          <g className="av__body">
            <path
              className="av__hair"
              d="M126 160C120 108 142 92 170 92S220 108 214 160L222 300C196 312 144 312 118 300Z"
            />
            <path className="av__skin-shade" d="M160 184h20v36h-20z" />

            <path className="av__blazer" d="M90 425C90 296 106 228 150 214H190C234 228 250 296 250 425Z" />
            <path className="av__top" d="M151 216Q170 232 189 216L196 425H144Z" />
            <path className="av__blazer-shade" d="M151 216L137 300L157 256Z" />
            <path className="av__blazer-shade" d="M189 216L203 300L183 256Z" />

            {/* Typing arms (mostly hidden behind the laptop) */}
            <path
              className="av__arm av__arm--l av__blazer-shade"
              d="M104 268C96 310 104 340 128 352L140 340C124 330 118 305 120 276Z"
            />
            <path
              className="av__arm av__arm--r av__blazer-shade"
              d="M236 268C244 310 236 340 212 352L200 340C216 330 222 305 220 276Z"
            />

            {/* Hair falling over the shoulders */}
            <path
              className="av__hair"
              d="M136 128C128 172 132 222 122 290C130 290 136 282 139 268C143 234 140 190 144 150Z"
            />
            <path
              className="av__hair"
              d="M204 128C212 172 208 222 218 290C210 290 204 282 201 268C197 234 200 190 196 150Z"
            />

            <g className="av__head">
              <ellipse className="av__skin" cx="134" cy="152" rx="5" ry="8" />
              <ellipse className="av__skin" cx="206" cy="152" rx="5" ry="8" />
              <circle className="av__earring" cx="134" cy="163" r="2" />
              <circle className="av__earring" cx="206" cy="163" r="2" />
              <ellipse className="av__skin" cx="170" cy="150" rx="36" ry="44" />
              <circle className="av__blush" cx="150" cy="164" r="6" />
              <circle className="av__blush" cx="190" cy="164" r="6" />

              <path className="av__brow" d="M148 134Q155 129.5 162.5 132.5" />
              <path className="av__brow" d="M177.5 132.5Q185 129.5 192 134" />

              <g className="av__blink">
                <g className="av__eyes">
                  <ellipse className="av__eye" cx="156" cy="145" rx="3.6" ry="4.3" />
                  <ellipse className="av__eye" cx="184" cy="145" rx="3.6" ry="4.3" />
                  <circle className="av__glint" cx="157.3" cy="143.4" r="1.1" />
                  <circle className="av__glint" cx="185.3" cy="143.4" r="1.1" />
                </g>
              </g>

              <path className="av__nose" d="M170 150Q166.5 159.5 169.5 162.5Q171.5 163.5 173.5 161.8" />
              <path className="av__mouth" d="M161 172Q170 179.5 179 172" />

              <path
                className="av__hair"
                d="M132 158C126 112 148 96 170 96S214 112 208 158C204 132 192 116 172 112L170 106L168 112C148 116 136 132 132 158Z"
              />
            </g>
          </g>

          {/* Waving arm: only shown while waving */}
          <g className="av__wave" aria-hidden="true">
            <path className="av__blazer" d="M220 262C238 254 250 228 254 206L270 210C268 238 252 268 232 280Z" />
            <ellipse className="av__skin" cx="262" cy="194" rx="9" ry="11" />
            <ellipse className="av__skin" cx="252.5" cy="199" rx="3" ry="6" transform="rotate(-30 252.5 199)" />
          </g>

          {/* Desk, laptop, mug */}
          <rect x="0" y="360" width="340" height="45" fill="#1b1d19" />
          <rect x="0" y="360" width="340" height="1" fill="#2e322b" />
          <rect x="0" y="405" width="340" height="20" fill="#121411" />

          <rect x="106" y="300" width="128" height="88" rx="8" fill="#2b2e28" stroke="#3a3e36" />
          <g transform="translate(152 326) scale(0.56)">
            <path
              d="M43 16.5C39.5 12.5 33 11.5 27.5 12.8 20.5 14.5 18 21.5 22.5 25.6 27.5 30 39.5 29.8 43.4 36.6 47 43 42 50.5 32.5 51.6 25.5 52.4 19.6 49.8 16.5 45.5"
              stroke="#f2f3ec"
              strokeOpacity="0.75"
              strokeWidth="5.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle className="av__lid-dot" cx="51.5" cy="48.5" r="4.5" />
          </g>
          <rect x="98" y="386" width="144" height="6" rx="3" fill="#3a3e36" />

          <g className="av__steam" stroke="#8d9286" strokeWidth="1.5" strokeLinecap="round" fill="none">
            <path d="M49 348c-3-5 3-8 0-13" />
            <path d="M59 346c-3-5 3-8 0-13" />
          </g>
          <rect x="40" y="354" width="30" height="34" rx="4" fill="#0b0c0a" stroke="#3a3e36" />
          <path d="M70 362c8 0 8 16 0 16" stroke="#3a3e36" strokeWidth="3" fill="none" />
          <text className="av__mug-text" x="55" y="376">
            &lt;/&gt;
          </text>
        </svg>

        <Image
          className="av__photo"
          src="/profile.webp"
          alt={`Portrait of ${name} at her desk`}
          fill
          sizes="(min-width: 900px) 340px, 100vw"
        />
      </div>

      <figcaption>
        <button type="button" aria-pressed={real} onClick={() => setReal((r) => !r)}>
          <span className="av__toggle-dot" aria-hidden="true" />
          {real ? "Back to the avatar" : "See the real me"}
        </button>
        <span>{location}</span>
      </figcaption>
    </figure>
  );
}
