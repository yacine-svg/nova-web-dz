"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import gsap from "gsap";
import { navLinks } from "@/config/site";
import { scrollToId } from "@/lib/scroll";
import { useLiquidBlob } from "@/lib/useLiquidBlob";
import { useSelection } from "./SelectionProvider";
import { Fx } from "./Glass";
import { ArrowIcon, MenuIcon, MoonIcon, NovaMark, SunIcon } from "./Icons";
import { useTheme } from "@/lib/theme";

export default function Navbar() {
  const { selected, openSheet } = useSelection();
  const count = selected.length;

  const [active, setActive] = useState<string | null>("top");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const linksRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLSpanElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const firstRender = useRef(true);

  useLiquidBlob(linksRef, blobRef, active);
  const { theme, toggle: toggleTheme } = useTheme();
  const themeLabel = theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre";

  // Which section is on screen
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = navLinks.find((l) => visible.get(l.id));
        if (current) setActive(current.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // The bar gets a background once the page moves
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Badge pops when the selection changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (countRef.current && count > 0) {
      gsap.fromTo(countRef.current, { scale: 0.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
    }
  }, [count]);

  // Phone menu
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (menuOpen) {
      gsap.set(sheet, { display: "flex" });
      gsap.fromTo(sheet, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" });
    } else {
      gsap.to(sheet, {
        opacity: 0,
        y: -10,
        duration: 0.16,
        ease: "power2.in",
        onComplete: () => {
          // display:none, not visibility: a hidden element with an SVG filter still paints in Chromium
          gsap.set(sheet, { display: "none" });
        },
      });
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToId(id);
  };

  const onCta = () => {
    setMenuOpen(false);
    if (count > 0) openSheet();
    else scrollToId("services");
  };

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <a className="skip" href="#services">
        Aller aux services
      </a>
      <div className="nav__bar">
        <Fx />
        <a href="#top" className="nav__brand" onClick={go("top")} aria-label="Nova Web Dz, retour en haut">
          <NovaMark size={34} />
          <span className="nav__name">Nova Web Dz</span>
        </a>

        <nav aria-label="Navigation principale" className="nav__pill glass">
          <Fx />
          <div className="nav__links" ref={linksRef}>
            <span className="nav__blob" ref={blobRef} aria-hidden="true" />
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                data-key={l.id}
                className={`nav__link ${active === l.id ? "is-active" : ""}`}
                aria-current={active === l.id ? "true" : undefined}
                onClick={go(l.id)}
              >
                {l.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="nav__end">
          <button
            type="button"
            className="nav__round nav__theme glass"
            aria-label={theme ? themeLabel : "Changer de thème"}
            onClick={(e) => toggleTheme(e)}
          >
            <Fx />
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>

          <button type="button" className="btn btn--primary btn--arrow nav__cta" onClick={onCta}>
            <span className="nav__cta-label">{count > 0 ? "Ma demande" : "Demander un devis"}</span>
            <span className="nav__cta-short">Devis</span>
            {count > 0 ? (
              <span className="btn__disc num" ref={countRef} aria-label={`${count} service${count > 1 ? "s" : ""} sélectionné${count > 1 ? "s" : ""}`}>
                {count}
              </span>
            ) : (
              <span className="btn__disc" aria-hidden="true">
                <ArrowIcon />
              </span>
            )}
          </button>

          <button
            type="button"
            className="nav__round nav__menu glass"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Fx />
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      <div id="menu-mobile" className="nav__sheet glass" ref={sheetRef} aria-hidden={!menuOpen}>
        <Fx />
        {navLinks.map((l) => (
          <a key={l.id} href={`#${l.id}`} className="nav__sheet-link" onClick={go(l.id)} tabIndex={menuOpen ? 0 : -1}>
            {l.label}
          </a>
        ))}
      </div>
    </header>
  );
}
