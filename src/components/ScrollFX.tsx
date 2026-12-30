"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * One quiet scroll animation: elements with data-fx="fade" rise 14px as they enter, once.
 * Nothing is hidden without JavaScript or with reduced motion, and nothing replays on the way back up.
 */
export default function ScrollFX() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const below = gsap.utils
        .toArray<HTMLElement>("[data-fx='fade']")
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
      gsap.set(below, { y: 14, opacity: 0 });
      ScrollTrigger.batch(below, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power2.out", clearProps: "transform" }),
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    return () => mm.revert();
  }, []);

  return null;
}
