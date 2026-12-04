"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";

export type HeroSlide = { src: StaticImageData; alt: string; position?: string };

const INTERVAL_MS = 6000;

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getReducedMotion = () => window.matchMedia(REDUCE_QUERY).matches;

/**
 * Hero photos stacked in the cut frame, swapping every few seconds with a cross-fade.
 * The first slide is the one rendered with priority (LCP); the rest load right after.
 * Rotation waits while the tab is hidden and never starts under reduced motion.
 */
export function HeroSlides({ slides, sizes }: { slides: HeroSlide[]; sizes: string }) {
  const [active, setActive] = useState(0);
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  useEffect(() => {
    if (reduceMotion || slides.length < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion, slides.length]);

  return slides.map((slide, i) => (
    <Image
      key={slide.src.src}
      src={slide.src}
      alt={slide.alt}
      aria-hidden={i !== active}
      priority={i === 0}
      placeholder="blur"
      sizes={sizes}
      className={`hero-slide absolute inset-0 h-full w-full object-cover ${slide.position ?? ""}`}
      data-active={i === active || undefined}
    />
  ));
}
