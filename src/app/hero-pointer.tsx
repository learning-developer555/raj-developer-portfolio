"use client";

import { useEffect, useRef } from "react";

export default function HeroPointer() {
  const pulseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pulse = pulseRef.current;
    const hero = pulse?.closest<HTMLElement>(".hero");
    if (!hero || !pulse) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let animation: Animation | undefined;

    function move(event: PointerEvent) {
      if (!hero || !motion.matches || event.pointerType === "touch") return;

      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const { left, top } = hero.getBoundingClientRect();
        hero.style.setProperty("--cursor-x", `${event.clientX - left}px`);
        hero.style.setProperty("--cursor-y", `${event.clientY - top}px`);
        hero.dataset.cursorActive = "true";
      });
    }

    function leave() {
      window.cancelAnimationFrame(frame);
      hero?.removeAttribute("data-cursor-active");
    }

    function click(event: MouseEvent) {
      if (!hero || !pulse || !motion.matches || event.detail === 0) return;

      const { left, top } = hero.getBoundingClientRect();
      pulse.style.left = `${event.clientX - left}px`;
      pulse.style.top = `${event.clientY - top}px`;
      animation?.cancel();
      animation = pulse.animate(
        [
          { opacity: 0.8, transform: "translate(-50%, -50%) scale(0.4)" },
          { opacity: 0, transform: "translate(-50%, -50%) scale(2.9)" },
        ],
        { duration: 540, easing: "cubic-bezier(.16, 1, .3, 1)" },
      );
    }

    function reset() {
      leave();
      animation?.cancel();
    }

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("click", click);
    motion.addEventListener("change", reset);

    return () => {
      reset();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("click", click);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return <span ref={pulseRef} className="hero-pulse" aria-hidden="true" />;
}
