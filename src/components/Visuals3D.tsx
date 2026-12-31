"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import clay from "../../public/hero/villa-clay.webp";
import dusk from "../../public/hero/villa-dusk.webp";
import { visuals } from "@/config/site";
import { getLenis, scrollToId } from "@/lib/scroll";
import { useSelection } from "./SelectionProvider";
import { ArrowIcon, CloseIcon, TurnIcon } from "./Icons";

/** Before / after of the villa, then a gallery of demo images. The slider is a native range input, so keyboard and touch both work. */
export default function Visuals3D() {
  const { setFilter } = useSelection();
  const [pos, setPos] = useState(46);
  const [shown, setShown] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const visual = visuals[shown];

  const enlarge = (i: number) => {
    setShown(i);
    dialog.current?.showModal();
    getLenis()?.stop();
  };

  return (
    <section id="visuels-3d" className="section">
      <div className="wrap">
        <div className="section__head section__head--split">
          <h2 className="section__title">De la maquette au rendu final</h2>
          <div>
            <p className="section__lead">
              Ces bâtiments sont fictifs&nbsp;: ils ont été modélisés et éclairés en 3D pour ce site. Glissez pour passer
              de la maquette blanche à l&apos;image finale.
            </p>
            <div className="section__buttons">
              <Link href="/maquette" className="btn btn--primary btn--arrow">
                Tourner autour en 3D
                <span className="btn__disc" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </Link>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  setFilter("3d");
                  scrollToId("services");
                }}
              >
                Voir les services 3D
              </button>
            </div>
          </div>
        </div>

        <div className="compare" style={{ "--pos": `${pos}%` } as CSSProperties} data-fx="fade">
          <Image src={dusk} alt="Rendu final : villa à arcades au coucher du soleil, avec piscine et montagnes" fill sizes="(max-width: 1560px) 100vw, 1560px" />
          <div className="compare__before">
            <Image src={clay} alt="Maquette blanche de la même villa, sans couleurs ni matériaux" fill sizes="(max-width: 1560px) 100vw, 1560px" />
          </div>
          <span className="compare__tag compare__tag--l" aria-hidden="true">Maquette</span>
          <span className="compare__tag compare__tag--r" aria-hidden="true">Rendu</span>
          <span className="compare__bar" aria-hidden="true" />
          <input
            type="range"
            className="compare__range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Comparer la maquette et le rendu final"
            aria-valuetext={`${pos} % maquette, ${100 - pos} % rendu`}
          />
        </div>

        <ul className="gallery">
          {visuals.map((v, i) => (
            <li key={v.image} className="gallery__item" data-fx="fade">
              <button type="button" className="gallery__open" onClick={() => enlarge(i)}>
                <Image src={v.image} alt={v.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
                <span className="sr-only">Agrandir l&apos;image</span>
              </button>
              <div className="gallery__text">
                <div>
                  <h3 className="work__name">{v.title}</h3>
                  <p className="work__label">{v.text}</p>
                </div>
                {v.model && (
                  <Link href={v.model} className="btn btn--outline btn--sm">
                    <TurnIcon size={18} />
                    Tourner en 3D
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={visual.title}
        data-lenis-prevent
        onClose={() => getLenis()?.start()}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="lightbox__in">
          <Image src={visual.image} alt={visual.alt} width={1600} height={1000} sizes="100vw" />
          <div className="lightbox__foot">
            <p>{visual.title}</p>
            <button type="button" className="btn btn--sm btn--ondark" onClick={() => dialog.current?.close()} autoFocus>
              <CloseIcon size={14} />
              Fermer
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
