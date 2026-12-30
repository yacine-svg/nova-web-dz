"use client";

import { useCallback, useEffect, type RefObject } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "./scroll";

/**
 * The dark pill that slides to the active item (navbar, service filters).
 * Items inside the container need a `data-key` attribute.
 */
export function useLiquidBlob(
  containerRef: RefObject<HTMLElement | null>,
  blobRef: RefObject<HTMLElement | null>,
  restingKey: string | null,
) {
  const moveTo = useCallback(
    (key: string | null, instant = false) => {
      const container = containerRef.current;
      const blob = blobRef.current;
      if (!container || !blob) return;

      const target = key ? container.querySelector<HTMLElement>(`[data-key="${key}"]`) : null;
      if (!target) {
        gsap.to(blob, { scaleX: 0.4, scaleY: 0, duration: instant ? 0 : 0.35, ease: "power3.in" });
        return;
      }

      const box = { x: target.offsetLeft, y: target.offsetTop, width: target.offsetWidth, height: target.offsetHeight };
      if (instant) {
        gsap.set(blob, { ...box, scaleX: 1, scaleY: 1 });
        return;
      }

      gsap.to(blob, { ...box, scaleX: 1, scaleY: 1, duration: prefersReducedMotion() ? 0 : 0.4, ease: "power3.out", overwrite: true });
    },
    [containerRef, blobRef],
  );

  useEffect(() => {
    moveTo(restingKey);
  }, [restingKey, moveTo]);

  useEffect(() => {
    const onResize = () => moveTo(restingKey, true);
    window.addEventListener("resize", onResize);
    // fonts can change widths after first paint
    document.fonts?.ready.then(onResize).catch(() => {});
    return () => window.removeEventListener("resize", onResize);
  }, [restingKey, moveTo]);

  return moveTo;
}
