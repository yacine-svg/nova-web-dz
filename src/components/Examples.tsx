import Image from "next/image";
import { demos } from "@/config/site";
import { ArrowUpRightIcon } from "./Icons";

export default function Examples() {
  return (
    <section id="exemples" className="section">
      <div className="wrap">
        <div className="section__head section__head--split">
          <h2 className="section__title">Des sites à ouvrir maintenant</h2>
          <p className="section__lead">
            Des sites de démonstration réalisés par Nova Web Dz. Ouvrez-les sur votre téléphone pour voir le rendu réel.
          </p>
        </div>
        <ul className="works">
          {demos.map((d, i) => (
            <li key={d.url} className={`work ${i === 0 ? "work--big" : ""}`} data-fx="fade">
              <a className="work__link" href={d.url} target="_blank" rel="noopener noreferrer">
                <span className="work__shot">
                  <Image
                    src={d.image}
                    alt=""
                    fill
                    sizes={i === 0 ? "(max-width: 760px) 100vw, 66vw" : "(max-width: 760px) 100vw, 33vw"}
                  />
                </span>
                <span className="work__foot">
                  <span>
                    <span className="work__name">{d.name}</span>
                    <span className="work__label">{d.label}</span>
                  </span>
                  <span className="disc disc--soft" aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                </span>
                <span className="sr-only"> (ouvre un nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
