"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import Lenis from "lenis";

export default function DesktopScroll() {
  const pathname = usePathname();

  useEffect(() => {
    // The CRT locks the document until the visitor enters.
    if (pathname === "/") return;
    const media = gsap.matchMedia();
    media.add("(any-pointer: fine)", () => {
      const scroll = new Lenis({
        wheelMultiplier: .7,
        lerp: .55,
        syncTouch: false,
        allowNestedScroll: true,
        virtualScroll({ event, deltaX, deltaY }) {
          if (!(event instanceof WheelEvent) || !event.cancelable || event.defaultPrevented ||
              event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(deltaX) > Math.abs(deltaY) ||
              document.querySelector("dialog[open]")) return false;

          // Discard the previous direction's remaining travel on reversal.
          if ((scroll.targetScroll - scroll.animatedScroll) * deltaY < 0) scroll.reset();
          return true;
        },
      });
      // Native scroll events already drive ScrollTrigger. Share the GSAP clock.
      const tick = (seconds: number) => scroll.raf(seconds * 1000);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        scroll.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  return null;
}
