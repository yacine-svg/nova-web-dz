"use client";

import { useState } from "react";
import Image from "next/image";
import dusk from "../../public/hero/villa-dusk.webp";
import night from "../../public/hero/villa-night.webp";
import { demos, rail, services, site, type CategoryId } from "@/config/site";
import { formatDA } from "@/lib/pricing";
import { scrollToId } from "@/lib/scroll";
import { whatsappLink } from "@/lib/whatsapp";
import { useSelection } from "./SelectionProvider";
import { Fx } from "./Glass";
import { ArrowIcon, ArrowUpRightIcon, CategoryIcon, ClockIcon, TagIcon, WhatsAppIcon, WindowIcon } from "./Icons";

const cheapest = Math.min(...services.flatMap((s) => (s.price === null ? [] : [s.price])));
const vitrine = services.find((s) => s.id === "vitrine");

export default function Hero() {
  const { setFilter } = useSelection();
  const [slide, setSlide] = useState(0);
  const demo = demos[slide];

  const pick = (category: CategoryId) => {
    setFilter(category);
    scrollToId("services");
  };
  const step = (by: number) => setSlide((i) => (i + by + demos.length) % demos.length);

  return (
    <section id="top" className="hero">
      <div className="hero__frame">
        {/* Same villa at sunset and at night: the theme button switches the lights on */}
        <div className="hero__scene" aria-hidden="true">
          <Image className="hero__img hero__img--dusk" src={dusk} alt="" fill priority sizes="(max-width: 760px) 190vw, 100vw" />
          <Image className="hero__img hero__img--night" src={night} alt="" fill sizes="(max-width: 760px) 190vw, 100vw" />
        </div>

        <nav className="rail glass" aria-label="Raccourcis vers les services">
          <Fx />
          {rail.map((r) => (
            <button key={r.id} type="button" className="rail__item" onClick={() => pick(r.id)}>
              <span className="rail__icon">
                <CategoryIcon id={r.id} />
              </span>
              {r.label}
            </button>
          ))}
          <a className="rail__item rail__item--wa" href={whatsappLink(site.whatsapp)} target="_blank" rel="noopener noreferrer">
            <span className="rail__icon">
              <WhatsAppIcon size={20} />
            </span>
            WhatsApp
          </a>
        </nav>

        <div className="hero__copy">
          <h1 className="hero__title">
            <span className="hero__line">Votre projet</span> <span className="hero__line">
              prend <em>forme</em>
            </span>
          </h1>
          <p className="hero__lead">
            Sites web, applications, vidéos et visuels 3D pour les entreprises, les architectes et les étudiants en
            Algérie.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary btn--arrow" onClick={() => scrollToId("services")}>
              Composer mon projet
              <span className="btn__disc" aria-hidden="true">
                <ArrowIcon />
              </span>
            </button>
            <button type="button" className="btn btn--frost glass" onClick={() => scrollToId("exemples")}>
              <Fx />
              Voir des exemples
            </button>
          </div>
        </div>
      </div>

      <div className="hero__cards">
        <article className="feature glass" aria-label="Sites de démonstration">
          <Fx />
          <div className="feature__shot">
            <Image key={demo.image} src={demo.image} alt={`Page d'accueil du site ${demo.name}`} fill sizes="(max-width: 760px) 90vw, 260px" />
          </div>
          <div className="feature__body">
            <div aria-live="polite" aria-atomic="true">
              <h2 className="feature__name">{demo.name}</h2>
              <p className="feature__label">{demo.label}, site de démonstration</p>
            </div>
            <a className="link" href={demo.url} target="_blank" rel="noopener noreferrer">
              Ouvrir le site
              <ArrowUpRightIcon />
              <span className="sr-only"> {demo.name} (nouvel onglet)</span>
            </a>
            <div className="feature__nav">
              <span className="feature__count num">
                {slide + 1} / {demos.length}
              </span>
              <button type="button" className="disc disc--soft" aria-label="Site précédent" onClick={() => step(-1)}>
                <ArrowIcon className="flip" />
              </button>
              <button type="button" className="disc" aria-label="Site suivant" onClick={() => step(1)}>
                <ArrowIcon />
              </button>
            </div>
          </div>
        </article>

        <dl className="facts glass">
          <Fx />
          <div className="facts__item">
            <WindowIcon />
            <dt>sites en démonstration</dt>
            <dd>{demos.length}</dd>
          </div>
          <div className="facts__item">
            <TagIcon />
            <dt>premier tarif</dt>
            <dd className="num">{formatDA(cheapest)}</dd>
          </div>
          {vitrine && (
            <div className="facts__item">
              <ClockIcon />
              <dt>pour un site vitrine</dt>
              <dd>{vitrine.delay}</dd>
            </div>
          )}
        </dl>

        <button type="button" className="pitch" onClick={() => scrollToId("visuels-3d")}>
          <span className="pitch__top">
            <CategoryIcon id="3d" size={26} />
            <span className="disc disc--light" aria-hidden="true">
              <ArrowUpRightIcon />
            </span>
          </span>
          <span className="pitch__title">Architecte ou promoteur&nbsp;?</span>
          <span className="pitch__text">Montrez le bâtiment avant le chantier, en images 3D.</span>
        </button>
      </div>
    </section>
  );
}
