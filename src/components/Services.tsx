"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories, services } from "@/config/site";
import { formatDA, priceLabel, totalLabel } from "@/lib/pricing";
import { useLiquidBlob } from "@/lib/useLiquidBlob";
import { prefersReducedMotion } from "@/lib/scroll";
import { useSelection } from "./SelectionProvider";
import { Fx } from "./Glass";
import { CheckIcon, CloseIcon, PlusIcon } from "./Icons";
import AnimatedNumber from "./AnimatedNumber";
import Addons from "./Addons";

export default function Services() {
  const { selected, toggleService, removeService, totals, openSheet, filter, setFilter } = useSelection();
  const tilesRef = useRef<HTMLDivElement>(null);
  const firstFilter = useRef(true);

  const segRef = useRef<HTMLDivElement>(null);
  const segBlobRef = useRef<HTMLSpanElement>(null);
  useLiquidBlob(segRef, segBlobRef, filter);

  const count = totals.items.length;

  // Changing the filter: re-measure scroll positions, then the visible tiles bounce back in
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    ScrollTrigger.refresh();
    if (prefersReducedMotion() || !tilesRef.current) return;
    const shown = tilesRef.current.querySelectorAll(".tile:not([hidden])");
    gsap.fromTo(
      shown,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, scale: 1, duration: 0.3, stagger: 0.03, ease: "power3.out", overwrite: true },
    );
  }, [filter]);

  const onTile = (id: string) => (e: MouseEvent<HTMLButtonElement>) => {
    toggleService(id);
    if (prefersReducedMotion()) return;
    const tile = e.currentTarget;
    const check = tile.querySelector(".tile__check");
    if (check) gsap.fromTo(check, { scale: 0.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
  };

  return (
    <section id="services" className="section services">
      <div className="wrap">
        <div className="section__head services__head">
          <div>
            <h2 className="section__title">Composez votre projet</h2>
            <p className="section__lead">
              Touchez un ou plusieurs services pour les ajouter. Les prix sont des tarifs de départ en dinars&nbsp;; le
              prix final, ou le devis, est confirmé avec vous sur WhatsApp.
            </p>
          </div>

          <div className="seg" role="group" aria-label="Filtrer les services">
            <div className="seg__inner" ref={segRef}>
              <span className="seg__blob" ref={segBlobRef} aria-hidden="true" />
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-key={c.id}
                  className={`seg__btn ${filter === c.id ? "is-active" : ""}`}
                  aria-pressed={filter === c.id}
                  onClick={() => setFilter(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="services__layout">
          <div className="tiles" ref={tilesRef}>
            {services.map((s) => {
              const on = selected.includes(s.id);
              // all tiles stay in the page (hidden when filtered out) so scroll animations keep track of them
              const shown = filter === "all" || s.category === filter;
              return (
                <button
                  key={s.id}
                  type="button"
                  hidden={!shown}
                  className={`tile ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  onClick={onTile(s.id)}
                >
                  <span className="tile__top">
                    <span className="tile__name">{s.name}</span>
                    <span className="tile__check" aria-hidden="true">
                      {on ? <CheckIcon /> : <PlusIcon />}
                    </span>
                  </span>
                  <span className="tile__blurb">{s.blurb}</span>
                  <span className="tile__includes">
                    {s.includes.map((item) => (
                      <span key={item} className="tile__include">
                        {item}
                      </span>
                    ))}
                  </span>
                  <span className="tile__foot">
                    <span className="tile__price">
                      {s.from && <small>à partir de</small>}
                      <span className="num">{s.priceMax ? priceLabel(s) : s.price === null ? "Sur devis" : formatDA(s.price)}</span>
                    </span>
                    <span className="tile__delay">Délai&nbsp;: {s.delay}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <aside className="summary" aria-label="Votre sélection">
            <h3 className="summary__title">Votre sélection</h3>
            <div aria-live="polite">
              {count === 0 ? (
                <p className="summary__empty">Rien pour l&apos;instant. Touchez un service pour l&apos;ajouter.</p>
              ) : (
                <ul className="summary__list">
                  {totals.items.map((s) => (
                    <li key={s.id} className="summary__item">
                      <span className="summary__name">{s.name}</span>
                      <span className="summary__price num">
                        {priceLabel(s)}
                      </span>
                      <button
                        type="button"
                        className="summary__remove"
                        aria-label={`Retirer ${s.name}`}
                        onClick={() => removeService(s.id)}
                      >
                        <CloseIcon size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Addons />

            <div className="summary__total">
              <span className="summary__total-label">{totalLabel(totals)}</span>
              <strong className="summary__total-value">
                {totals.quoteOnly ? "Sur devis" : <AnimatedNumber value={totals.oneTime} />}
              </strong>
              {totals.oneTimeMax > totals.oneTime && (
                <span className="summary__monthly">jusqu&apos;à {formatDA(totals.oneTimeMax)}, selon le projet</span>
              )}
              {totals.monthly > 0 && <span className="summary__monthly">puis {formatDA(totals.monthly)} / mois</span>}
            </div>

            <button type="button" className="btn btn--primary btn--block" disabled={count === 0} onClick={openSheet}>
              Continuer
            </button>
          </aside>
        </div>
      </div>

      {/* Phone: floating bubble with the total */}
      <div className={`mbar ${count > 0 ? "is-on" : ""}`} aria-hidden={count === 0}>
        <div className="mbar__pill glass">
          <Fx />
          <span className="mbar__info">
            <span className="mbar__count">
              {count} service{count > 1 ? "s" : ""}
            </span>
            <strong className="mbar__total">
              {totals.quoteOnly ? (
                "Sur devis"
              ) : (
                <>
                  {totals.hasFrom ? "dès " : ""}
                  <AnimatedNumber value={totals.oneTime} />
                </>
              )}
            </strong>
          </span>
          <button type="button" className="btn btn--primary btn--sm" onClick={openSheet} tabIndex={count > 0 ? 0 : -1}>
            Continuer
          </button>
        </div>
      </div>
    </section>
  );
}
