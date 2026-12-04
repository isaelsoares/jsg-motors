"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import logo from "../../public/images/jsg-motors-logo.png";

/**
 * Runs before first paint: the splash plays once per session and never under reduced motion.
 * While it plays, `html.splash-on` holds the page's own entrance animations (see globals.css)
 * so the signboard still powers on when the splash lifts.
 */
const BOOT = `try{var d=document.documentElement;if(sessionStorage.getItem("jsg-splash")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("splash-skip")}else{sessionStorage.setItem("jsg-splash","1");d.classList.add("splash-on")}}catch(e){}`;

/**
 * Loading screen: black field, the logo powers on like the shop's sign, a light sweep crosses it,
 * then the panel is cut away on the brand's diagonal. Timing lives in CSS, so it also lifts without JS.
 */
export function Splash() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      root.classList.remove("splash-on");
      setGone(true);
    };
    if (!root.classList.contains("splash-on")) {
      finish();
      return;
    }
    const el = ref.current;
    const onEnd = (e: AnimationEvent) => {
      if (e.target === el && e.animationName === "splash-out") finish();
    };
    el?.addEventListener("animationend", onEnd);
    const fallback = window.setTimeout(finish, 4000);
    return () => {
      el?.removeEventListener("animationend", onEnd);
      window.clearTimeout(fallback);
    };
  }, []);

  if (gone) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <div ref={ref} className="splash" aria-hidden>
        <div className="splash-glow" />
        <div className="splash-mark">
          <Image src={logo} alt="" priority sizes="208px" className="splash-logo h-auto w-full" />
          <span className="pointer-events-none absolute inset-0 overflow-hidden mask-[url(/images/jsg-motors-logo.png)] mask-size-[100%_100%]">
            <span className="splash-sheen absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/55 to-transparent" />
          </span>
        </div>
        <div className="splash-bar">
          <span />
        </div>
      </div>
    </>
  );
}
