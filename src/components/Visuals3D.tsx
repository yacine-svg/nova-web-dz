"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import clay from "../../public/hero/villa-clay.webp";
import dusk from "../../public/hero/villa-dusk.webp";
import { scrollToId } from "@/lib/scroll";
import { useSelection } from "./SelectionProvider";

/** Before / after: the grey 3D model and the finished image of the same building. A native range input drives it, so keyboard and touch both work. */
export default function Visuals3D() {
  const { setFilter } = useSelection();
  const [pos, setPos] = useState(46);

  return (
    <section id="visuels-3d" className="section">
      <div className="wrap">
        <div className="section__head section__head--split">
          <h2 className="section__title">De la maquette au rendu final</h2>
          <div>
            <p className="section__lead">
              Cette villa n&apos;existe pas&nbsp;: elle a été modélisée et éclairée en 3D pour ce site. Glissez pour
              passer de la maquette blanche à l&apos;image finale.
            </p>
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
      </div>
    </section>
  );
}
