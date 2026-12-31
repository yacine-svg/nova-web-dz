"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dusk from "../../public/hero/villa-dusk.webp";
import { models, type Model } from "@/config/models";
import { useTheme } from "@/lib/theme";
import type { ModelScene } from "@/lib/modelScene";
import { Fx } from "./Glass";
import { ArrowIcon, MinusIcon, MoonIcon, NovaMark, PlusIcon, ShareIcon, SunIcon, TurnIcon } from "./Icons";

type Status = "loading" | "ready" | "error";

export default function Maquette({ slug }: { slug: Model["slug"] }) {
  const model = models.find((m) => m.slug === slug)!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ModelScene | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [shared, setShared] = useState("");
  const { theme, toggle } = useTheme();
  const night = theme === "dark";

  useEffect(() => {
    let cancelled = false;
    import("@/lib/modelScene")
      .then(({ createModelScene }) => createModelScene(canvas.current!, model, (r) => !cancelled && setProgress(r)))
      .then((scene) => {
        if (cancelled) return scene.dispose();
        view.current = scene;
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
      view.current?.dispose();
      view.current = null;
    };
  }, [model]);

  useEffect(() => {
    if (status === "ready") view.current?.setNight(night);
  }, [status, night]);

  const share = async () => {
    const data = { title: `${model.title}, Nova Web Dz`, url: window.location.origin + model.path };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        setShared("Lien copié");
        window.setTimeout(() => setShared(""), 4000);
      }
    } catch {
      /* the visitor closed the share window */
    }
  };

  const ready = status === "ready";

  return (
    <main className="maquette">
      <canvas
        ref={canvas}
        className={`maquette__canvas ${ready ? "is-ready" : ""}`}
        role="img"
        aria-label={`${model.description} Les boutons en bas de page permettent de tourner la maquette.`}
      />

      {!ready && (
        <div className="maquette__wait">
          <div className="maquette__poster">
            <Image src={slug === "villa" ? dusk : "/visuels/plan-f3.webp"} alt="" fill sizes="(max-width: 760px) 90vw, 560px" priority />
          </div>
          {status === "loading" ? (
            <p role="status">Chargement de la maquette{progress > 0 && progress < 1 ? ` : ${Math.round(progress * 100)} %` : ""}</p>
          ) : (
            <p role="alert">
              La maquette ne s&apos;affiche pas sur cet appareil. Essayez avec Chrome ou Safari à jour, ou regardez le
              rendu sur <Link className="link" href="/#visuels-3d">la page d&apos;accueil</Link>.
            </p>
          )}
        </div>
      )}

      <header className="maquette__top">
        <Link href="/" className="maquette__brand glass" aria-label="Nova Web Dz, retour à l'accueil">
          <Fx />
          <NovaMark size={28} />
          <span>Nova Web Dz</span>
        </Link>
        <div className="maquette__actions">
          <button type="button" className="btn btn--frost glass" onClick={share}>
            <Fx />
            <ShareIcon />
            <span aria-live="polite">{shared || "Partager"}</span>
          </button>
          <Link href="/?service=visite3d" className="btn btn--primary btn--arrow">
            <span className="maquette__long">Demander la mienne</span>
            <span className="maquette__short">Devis</span>
            <span className="btn__disc" aria-hidden="true">
              <ArrowIcon />
            </span>
          </Link>
        </div>
      </header>

      {ready && (
        <div className="maquette__bottom">
          <div className="maquette__intro glass">
            <Fx />
            <h1>{model.title}</h1>
            <p>Faites glisser pour tourner, pincez pour zoomer.</p>
            <nav className="maquette__models" aria-label="Autres maquettes">
              {models.map((m) => (
                <Link key={m.slug} href={m.path} aria-current={m.slug === slug ? "page" : undefined}>
                  {m.short}
                </Link>
              ))}
            </nav>
          </div>
          <div className="maquette__bar glass" role="group" aria-label="Commandes de la maquette">
            <Fx />
            <button type="button" className="tool" aria-label="Tourner à gauche" onClick={() => view.current?.turn(-1)}>
              <TurnIcon />
            </button>
            <button type="button" className="tool" aria-label="Tourner à droite" onClick={() => view.current?.turn(1)}>
              <TurnIcon className="flip" />
            </button>
            <button type="button" className="tool" aria-label="Zoomer" onClick={() => view.current?.zoom(1)}>
              <PlusIcon size={18} />
            </button>
            <button type="button" className="tool" aria-label="Dézoomer" onClick={() => view.current?.zoom(-1)}>
              <MinusIcon size={18} />
            </button>
            {model.hasUpperFloor && (
            <button
              type="button"
              className="tool tool--text"
              aria-pressed={open}
              onClick={() => {
                view.current?.setOpen(!open);
                setOpen(!open);
              }}
            >
              {open ? "Remettre l'étage" : "Retirer l'étage"}
            </button>
            )}
            <button type="button" className="tool tool--text tool--theme" aria-label={night ? "Voir de jour" : "Voir de nuit"} onClick={() => toggle()}>
              {night ? <SunIcon /> : <MoonIcon />}
              <span className="tool__label">{night ? "Jour" : "Nuit"}</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
