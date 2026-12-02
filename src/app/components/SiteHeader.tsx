"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";

type Item = { id: string; label: string };

type Props = {
  name: string;
  email: string;
  /** Shown at the bottom of the mobile menu, e.g. "Open to new opportunities". */
  availability: string;
  /** Section links. On the home page they are in-page anchors with scroll-spy. */
  items: Item[];
  /** Prefix for links when rendered off the home page, e.g. "/". */
  base?: string;
};

export default function SiteHeader({ name, email, availability, items, base = "" }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);

  // Page progress hairline + "scrolled" state, written straight to the DOM
  // so scrolling never re-renders React.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      header.style.setProperty("--progress", p.toFixed(4));
      header.dataset.scrolled = String(window.scrollY > 8);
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
  }, []);

  // Scroll-spy only applies when the sections live on this page.
  useEffect(() => {
    if (base) return;
    const first = items[0]?.id;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          // Scrolled back above the first section: nothing is current.
          else if (e.target.id === first && e.boundingClientRect.top > 0)
            setActive((a) => (a === first ? null : a));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items, base]);

  const closeMenu = () => menuRef.current?.close();

  return (
    <header ref={headerRef} className="site-header">
      <div className="wrap site-header__row">
        <Link href="/" className="brand" aria-label={`${name}, home`}>
          <Logo size={30} />
          <span>{name}</span>
        </Link>

        <nav className="nav" aria-label="Sections">
          <ul>
            {items.map(({ id, label }) => (
              <li key={id}>
                <a href={`${base}#${id}`} aria-current={active === id ? "location" : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Wide screens: the one persistent call to action */}
        <div className="header-cta">
          <a className="btn btn--primary btn--sm" href={`${base}#contact`}>
            Hire me
          </a>
        </div>

        <button
          type="button"
          className="menu-btn"
          aria-haspopup="dialog"
          onClick={() => menuRef.current?.showModal()}
        >
          <span aria-hidden="true" className="menu-btn__icon" />
          Menu
        </button>
      </div>

      <span className="site-header__progress" aria-hidden="true" />

      <dialog ref={menuRef} className="menu" aria-label="Menu">
        <div className="menu__top">
          <span>{name}</span>
          <button type="button" className="menu-btn" onClick={closeMenu}>
            <span aria-hidden="true" className="menu-btn__icon menu-btn__icon--close" />
            Close
          </button>
        </div>
        <nav aria-label="Sections">
          <ol>
            {items.map(({ id, label }, i) => (
              <li key={id} style={{ "--i": i } as React.CSSProperties}>
                <a
                  href={`${base}#${id}`}
                  onClick={closeMenu}
                  aria-current={active === id ? "location" : undefined}
                >
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu__foot">
          <p className="status">
            <span className="pulse" aria-hidden="true" />
            {availability}
          </p>
          <a className="btn btn--primary" href={`${base}#contact`} onClick={closeMenu}>
            Hire me
          </a>
          <a className="menu__email" href={`mailto:${email}`}>
            {email}
          </a>
        </div>
      </dialog>
    </header>
  );
}
